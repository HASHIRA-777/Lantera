import { prisma } from "../../core/db/prisma";
import { assignOrderToBatch } from "../batching/batch.service";

/* ===============================
   CREATE ORDER
================================ */

export const createOrder = async (req: any, res: any) => {
  try {
    const distributorId = req.tenant?.distributorId;

    const { retailerId, items, dispatchSlot } = req.body;

    if (!retailerId) {
      return res.status(400).json({
        error: "Retailer required"
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        error: "Items required"
      });
    }

    // ✅ Ensure retailer exists (CRITICAL FIX)
    const retailer = await prisma.retailer.findUnique({
      where: { id: retailerId }
    });

    if (!retailer) {
      return res.status(404).json({
        error: "Retailer not found"
      });
    }

    let totalValue = 0;
    const orderItems: any[] = [];

    for (const item of items) {

      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      });

      if (!product) {
        return res.status(400).json({
          error: `Invalid product ${item.productId}`
        });
      }

      const price = product.ptr;
      const value = price * item.quantity;

      totalValue += value;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price
      });
    }

    const order = await prisma.order.create({
      data: {
        retailerId,
        distributorId,
        totalValue,
        status: "ORDER_PLACED",
        paymentStatus: "PENDING",
        dispatchSlot: dispatchSlot || "GENERAL", // ✅ SAFE DEFAULT
        items: {
          create: orderItems
        }
      },
      include: {
        items: true,
        retailer: true
      }
    });

    res.json(order);

  } catch (error: any) {
    res.status(500).json({
      error: "Failed to create order",
      details: error.message
    });
  }
};

/* ===============================
   GET ORDERS (FIXED TENANT)
================================ */

export const getOrders = async (req: any, res: any) => {
  try {
    const distributorId = req.tenant?.distributorId;
    const { status } = req.query;

    const orders = await prisma.order.findMany({
      where: {
        distributorId,
        ...(status && { status: String(status) })
      },
      include: {
        items: true,
        retailer: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json(orders);
  } catch (err) {
    res.status(500).json({
      error: "Failed to fetch orders"
    });
  }
};

/* ===============================
   UPDATE STATUS
================================ */

export const updateOrderStatus = async (req: any, res: any) => {
  try {
    const orderId = req.params.id;
    const { status } = req.body;

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status }
    });

    res.json(updated);

  } catch (error) {
    res.status(500).json({
      error: "Failed to update order"
    });
  }
};

/* ===============================
   APPROVE ORDER (AUTO PIPELINE)
================================ */

export const approveOrder = async (req: any, res: any) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.update({
      where: { id },
      data: { status: "APPROVED" }
    });

    // ✅ AUTO PIPELINE TRIGGER
    await assignOrderToBatch(id);

    res.json({
      message: "Order approved and sent to batching",
      order
    });

  } catch (err: any) {
    res.status(500).json({
      error: "Failed to approve order",
      details: err.message
    });
  }
};