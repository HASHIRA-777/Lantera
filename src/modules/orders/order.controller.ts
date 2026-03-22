import { Response } from "express";
import { prisma } from "../../core/db/prisma";
import { TenantRequest } from "../../core/tenant/tenant.middleware";
import { assignOrderToBatch } from "../batching/batch.service";
import { autoAssignSlot } from "../batching/slot.engine";

/* ===============================
   HELPER FUNCTIONS
================================ */

function calculateRisk(outstanding: number, creditLimit: number) {
  if (creditLimit === 0) return "UNKNOWN";

  const ratio = outstanding / creditLimit;

  if (ratio >= 0.85) return "HIGH";
  if (ratio >= 0.5) return "MEDIUM";

  return "LOW";
}

/* ===============================
   CREATE ORDER
================================ */

export const createOrder = async (req: TenantRequest, res: Response) => {
  try {
    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({ error: "Distributor context missing" });
    }

    const { retailerId, items, paymentMethod, dispatchSlot } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "No items provided" });
    }

    let totalValue = 0;
    const orderItemsData: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findFirst({
        where: {
          id: item.productId,
          distributorId
        }
      });

      if (!product) {
        throw new Error("Product not found");
      }

      const price = product.ptr;
      const quantity = item.quantity;

      totalValue += price * quantity;

      orderItemsData.push({
        productId: product.id,
        quantity,
        price,
        distributorId
      });
    }

    const isPayLater = paymentMethod === "PAY_LATER";

    // ✅ SMART SLOT DECISION (outside transaction)
    const finalSlot =
      dispatchSlot ||
      await autoAssignSlot(distributorId);

    console.log("Dispatch decision:", {
      manual: dispatchSlot,
      final: finalSlot
    });

    const result = await prisma.$transaction(async (tx) => {

      const retailer = await tx.retailer.findFirst({
        where: {
          id: retailerId,
          distributorId
        },
        select: {
          outstanding: true,
          creditLimit: true
        }
      });

      if (!retailer) {
        throw new Error("Retailer not found");
      }

      if (isPayLater) {
        const projectedOutstanding =
          retailer.outstanding + totalValue;

        if (projectedOutstanding > retailer.creditLimit) {
          throw new Error("Credit limit exceeded");
        }
      }

      const order = await tx.order.create({
        data: {
          retailerId,
          distributorId,
          totalValue,
          dispatchSlot: finalSlot, // ✅ smart + manual hybrid
          paymentStatus: isPayLater ? "PENDING" : "PAID",
          status: "ORDER_PLACED",
          priority: "NORMAL",
          items: {
            create: orderItemsData
          }
        },
        include: { items: true }
      });

      if (isPayLater) {
        await tx.retailer.update({
          where: { id: retailerId },
          data: {
            outstanding: { increment: totalValue }
          }
        });

        await tx.ledgerEntry.create({
          data: {
            retailerId,
            distributorId,
            amount: totalValue,
            type: "CREDIT_UTILIZED",
            referenceId: order.id
          }
        });
      }

      return order;
    });

    // ✅ SMART BATCHING (unchanged, safe)
    await assignOrderToBatch(result.id);

    // ✅ fetch updated order (with batchId)
    const updatedOrder = await prisma.order.findUnique({
  where: { id: result.id },
  include: {
    items: true
  }
    });

  res.status(201).json(updatedOrder);
  
   } catch (error: any) {
     console.error(error);

     res.status(400).json({
      error: error.message || "Failed to create order"
    });
  }
};

/* ===============================
   CREATE MANUAL ORDER
================================ */

export const createManualOrder = async (req: TenantRequest, res: Response) => {
  try {
    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const { retailerId, items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        error: "No items provided"
      });
    }

    let totalValue = 0;

    const orderItems = items.map((item: any) => {
      totalValue += item.price * item.quantity;

      return {
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        distributorId
      };
    });

    const order = await prisma.order.create({
      data: {
        retailerId,
        distributorId,
        totalValue,
        dispatchSlot: "MANUAL",
        paymentStatus: "PENDING",
        status: "ORDER_PLACED",
        priority: "NORMAL",
        items: {
          create: orderItems
        }
      },
      include: {
        items: true
      }
    });

    await assignOrderToBatch(order.id);

    res.status(201).json(order);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to create manual order"
    });
  }
};

/* ===============================
   GET RETAILER ORDERS
================================ */

export const getRetailerOrders = async (req: TenantRequest, res: Response) => {
  try {
    const { id } = req.params;
    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const orders = await prisma.order.findMany({
      where: {
        retailerId: id,
        distributorId
      },
      include: {
        items: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(orders);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to fetch retailer orders"
    });
  }
};

/* ===============================
   GET DISTRIBUTOR ORDERS
================================ */

export const getDistributorOrders = async (req: TenantRequest, res: Response) => {
  try {
    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const orders = await prisma.order.findMany({
      where: { distributorId },
      include: {
        retailer: true,
        items: {
          include: { product: true }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const enrichedOrders = orders.map(order => {
      const ageMinutes =
        Math.floor((Date.now() - order.createdAt.getTime()) / 60000);

      const risk = calculateRisk(
        order.retailer.outstanding,
        order.retailer.creditLimit
      );

      return {
        ...order,
        ageMinutes,
        risk
      };
    });

    res.json(enrichedOrders);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to fetch orders"
    });
  }
};

/* ===============================
   UPDATE ORDER STATUS
================================ */

export const updateOrderStatus = async (req: TenantRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const result = await prisma.order.updateMany({
      where: {
        id,
        distributorId
      },
      data: { status }
    });

    if (result.count === 0) {
      return res.status(404).json({
        error: "Order not found"
      });
    }

    res.json({ success: true });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to update order status"
    });
  }
};