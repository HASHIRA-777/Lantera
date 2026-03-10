import { Request, Response } from "express";
import { mergeOrders } from "../services/batch.service";
import { saveBatch, getAllBatches, getBatch, updateBatchStatus } from "../services/batch.store";

export const createBatch = async (req: Request, res: Response) => {
  try {

    const orders = req.body.orders;

    const mergedItems = mergeOrders(orders);

    const batch = saveBatch(mergedItems);

    res.json({
      message: "Batch created",
      batch
    });

  } catch (error) {

    res.status(500).json({
      error: "Batch creation failed"
    });

  }
};



export const listBatches = (req: Request, res: Response) => {
  try {

    const batches = getAllBatches();

    res.json({
      success: true,
      batches
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: "Failed to fetch batches"
    });

  }
};

export const getPicklist = (req: Request, res: Response) => {
  try {

    const batchId = Number(req.params.id);

    const batch = getBatch(batchId);

    if (!batch) {
      return res.status(404).json({
        error: "Batch not found"
      });
    }

    const picklist = Object.entries(batch.items).map(([medicine, quantity]) => ({
      medicine,
      quantity
    }));

    res.json({
      batchId: batch.id,
      items: picklist
    });

  } catch (error) {

    res.status(500).json({
      error: "Failed to generate picklist"
    });

  }
};

export const changeBatchStatus = (req: Request, res: Response) => {
  try {

    const batchId = Number(req.params.id);
    const { status } = req.body;

    const batch = updateBatchStatus(batchId, status);

    if (!batch) {
      return res.status(404).json({
        error: "Batch not found"
      });
    }

    res.json({
      message: "Batch status updated",
      batch
    });

  } catch (error) {

    res.status(500).json({
      error: "Failed to update batch status"
    });

  }
};

import { prisma } from "../db/prisma";

export const mergeOrdersToBatch = async (req: Request, res: Response) => {
  try {

    const { orderIds } = req.body;

    if (!orderIds || orderIds.length === 0) {
      return res.status(400).json({
        error: "No orders provided"
      });
    }

    const result = await prisma.$transaction(async (tx) => {

      const batch = await tx.dispatchBatch.create({
        data: {}
      });

      await tx.order.updateMany({
        where: {
          id: { in: orderIds }
        },
        data: {
          batchId: batch.id,
          status: "MERGED"
        }
      });

      return batch;

    });

    res.json({
      message: "Orders merged into batch",
      batch: result
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Batch merge failed"
    });
  }
};

export const getBatchOrders = async (req: Request, res: Response) => {
  try {

    const { id } = req.params;

    const batch = await prisma.dispatchBatch.findUnique({
      where: { id },
      include: {
        orders: {
          include: {
            retailer: true,
            items: {
              include: {
                product: true
              }
            }
          }
        }
      }
    });

    if (!batch) {
      return res.status(404).json({
        error: "Batch not found"
      });
    }

    res.json({
      batchId: batch.id,
      orders: batch.orders
    });

  } catch (error) {

    res.status(500).json({
      error: "Failed to fetch batch orders"
    });

  }
};