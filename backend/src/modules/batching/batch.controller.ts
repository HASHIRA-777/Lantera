import { Request, Response } from "express";
import { prisma } from "../../core/db/prisma";
import {
  saveBatch,
  getAllBatches,
  getBatch,
  updateBatchStatus
} from "./batch.store";

/* ===============================
   CREATE DISPATCH BATCH (ORDERS)
================================ */

export const createBatch = async (req: Request, res: Response) => {
  try {
    const { orderIds } = req.body;

    if (!orderIds || orderIds.length === 0) {
      return res.status(400).json({
        error: "No orders provided"
      });
    }

    // ✅ Get distributor safely from tenant (FIXED)
    const distributorId = (req as any).tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const batch = await prisma.dispatchBatch.create({
      data: {
        status: "PENDING",
        distributorId
      }
    });

    await saveBatch(batch.id, orderIds);

    res.json({
      message: "Dispatch batch created successfully",
      batchId: batch.id
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to create dispatch batch"
    });
  }
};

/* ===============================
   CREATE PRODUCT BATCH (STOCK)
================================ */

export const createProductBatch = async (req: Request, res: Response) => {
  try {
    const { productId, batchNo, quantity, expiryDate } = req.body;

    const distributorId = (req as any).tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    if (!productId || !batchNo || !quantity || !expiryDate) {
      return res.status(400).json({
        error: "Missing required fields"
      });
    }

    const batch = await prisma.productBatch.create({
      data: {
        productId,
        batchNo,
        quantity,
        expiryDate: new Date(expiryDate),
        distributorId
      }
    });

    res.json({
      message: "Product batch created successfully",
      batch
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to create product batch"
    });
  }
};

/* ===============================
   GET ALL BATCHES (DISPATCH)
================================ */

export const getBatches = async (req: Request, res: Response) => {

  const distributorId = (req as any).tenant?.distributorId;

  const batches = await prisma.dispatchBatch.findMany({
    where: { distributorId },
    include: {
      orders: true
    },
    orderBy: { createdAt: "desc" }
  });

  res.json(batches);
};

/* ===============================
   GET SINGLE BATCH
================================ */

export const getSingleBatch = async (req: Request, res: Response) => {

  const { id } = req.params;
  const distributorId = (req as any).tenant?.distributorId;

  const batch = await prisma.dispatchBatch.findFirst({
    where: {
      id,
      distributorId
    },
    include: {
      orders: {
        include: {
          items: true
        }
      }
    }
  });

  if (!batch) {
    return res.status(404).json({
      error: "Batch not found"
    });
  }

  res.json(batch);
};

/* ===============================
   UPDATE BATCH STATUS
================================ */

export const changeBatchStatus = async (req: Request, res: Response) => {

  const { id } = req.params;
  const { status } = req.body;
  const distributorId = (req as any).tenant?.distributorId;

  const batch = await prisma.dispatchBatch.updateMany({
    where: {
      id,
      distributorId
    },
    data: { status }
  });

  if (batch.count === 0) {
    return res.status(404).json({
      error: "Batch not found or not authorized"
    });
  }

  res.json({
    message: "Batch status updated"
  });
};