import { Request, Response } from "express";
import { prisma } from "../../core/db/prisma";

export const getDashboard = async (req: Request, res: Response) => {
  try {
    const distributorId = (req as any).tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      pendingOrders,
      backorders,
      readyBatches,
      outstanding
    ] = await Promise.all([

      prisma.order.count({
        where: {
          distributorId,
          createdAt: { gte: today }
        }
      }),

      prisma.order.count({
        where: {
          distributorId,
          status: "ORDER_PLACED"
        }
      }),

      prisma.order.count({
        where: {
          distributorId,
          status: "BACKORDER"
        }
      }),

      prisma.dispatchBatch.count({
        where: {
          distributorId,
          status: "READY_FOR_DISPATCH"
        }
      }),

      prisma.retailer.aggregate({
        where: { distributorId },
        _sum: { outstanding: true }
      })
    ]);

    res.json({
      todayOrders: totalOrders,
      pendingOrders,
      backorders,
      readyBatches,
      totalOutstanding: outstanding._sum.outstanding || 0
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to load dashboard"
    });
  }
};