import { Request, Response } from "express";
import { prisma } from "../../core/db/prisma";
import { retryBackordersForProduct } from "../backorder/backorder.service";

/* ===============================
   ADD PRODUCT BATCH
================================ */

export const addBatch = async (req: Request, res: Response) => {
  try {
    const { productId, batchNo, quantity, expiryDate } = req.body;
    const distributorId = (req as any).tenant?.distributorId;

    // ✅ Safety check (important)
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

    // ✅ 🔥 AUTO BACKORDER RECOVERY (CORE FEATURE)
    await retryBackordersForProduct(productId, distributorId);

    res.json(batch);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create batch" });
  }
};


/* ===============================
   GET ALL BATCHES
================================ */

export const getBatches = async (req: Request, res: Response) => {
  try {
    const distributorId = (req as any).tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const batches = await prisma.productBatch.findMany({
      where: { distributorId },
      include: { product: true },
      orderBy: { expiryDate: "asc" }
    });

    res.json(batches);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to fetch batches"
    });
  }
};