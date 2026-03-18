import { Request, Response } from "express";
import { prisma } from "../../core/db/prisma";
import {
  saveBatch,
  getAllBatches,
  getBatch,
  updateBatchStatus
} from "./batch.store";

/* ===============================
   CREATE BATCH
================================ */

export const createBatch = async (req: Request, res: Response) => {
  try {

    const { orderIds } = req.body;

    if (!orderIds || orderIds.length === 0) {
      return res.status(400).json({
        error: "No orders provided"
      });
    }

    // get distributor from first order
    const firstOrder = await prisma.order.findUnique({
      where: { id: orderIds[0] },
      select: { distributorId: true }
    });

    if (!firstOrder) {
      return res.status(404).json({
        error: "Order not found"
      });
    }

    const batch = await prisma.dispatchBatch.create({
      data: {
        status: "PENDING",
        distributorId: firstOrder.distributorId
      }
    });

    await saveBatch(batch.id, orderIds);

    res.json({
      message: "Batch created successfully",
      batchId: batch.id
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to create batch"
    });

  }
};

/* ===============================
   GET ALL BATCHES
================================ */

export const getBatches = async (_req: Request, res: Response) => {

  const batches = await getAllBatches();

  res.json(batches);

};

/* ===============================
   GET SINGLE BATCH
================================ */

export const getSingleBatch = async (req: Request, res: Response) => {

  const { id } = req.params;

  const batch = await getBatch(id);

  res.json(batch);

};

/* ===============================
   UPDATE BATCH STATUS
================================ */

export const changeBatchStatus = async (req: Request, res: Response) => {

  const { id } = req.params;
  const { status } = req.body;

  const batch = await updateBatchStatus(id, status);

  res.json(batch);

};