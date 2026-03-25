import { Response } from "express";
import { prisma } from "../../core/db/prisma";
import { TenantRequest } from "../../core/tenant/tenant.middleware";
import { assignOrderToBatch } from "../batching/batch.service";

/* ===============================
   GET BACKORDERS
================================ */

export const getBackorders = async (req: TenantRequest, res: Response) => {

  try {

    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const orders = await prisma.order.findMany({
      where: {
        distributorId,
        status: "BACKORDERED"
      },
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

    res.json(orders);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to fetch backorders"
    });

  }

};


/* ===============================
   RETRY BACKORDER
================================ */

export const retryBackorder = async (req: TenantRequest, res: Response) => {

  try {

    const { orderId } = req.params;

    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    // ✅ Check if order exists
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        distributorId
      }
    });

    if (!order) {
      return res.status(404).json({
        error: "Order not found"
      });
    }

    if (order.status !== "BACKORDERED") {
      return res.status(400).json({
        error: "Order is not backordered"
      });
    }

    // 🔥 Reset status before retry
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "ORDER_PLACED",
        notes: null
      }
    });

    // 🔥 Re-run batching logic
    const result = await assignOrderToBatch(orderId);

    res.json({
      message: "Backorder retried",
      result
    });

  } catch (error: any) {

    console.error(error);

    res.status(400).json({
      error: error.message || "Retry failed"
    });

  }

};