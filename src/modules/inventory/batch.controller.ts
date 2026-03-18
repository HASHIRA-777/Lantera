import { Request, Response } from "express";
import { prisma } from "../../core/db/prisma";

export const addBatch = async (req: Request, res: Response) => {
  try {
    const { productId, batchNo, quantity, expiryDate } = req.body;
    const distributorId = (req as any).tenant?.distributorId;

    const batch = await prisma.productBatch.create({
      data: {
        productId,
        batchNo,
        quantity,
        expiryDate: new Date(expiryDate),
        distributorId
      }
    });

    res.json(batch);
  } catch (error) {
    res.status(500).json({ error: "Failed to create batch" });
  }
};

export const getBatches = async (req: Request, res: Response) => {
  const distributorId = (req as any).tenant?.distributorId;

  const batches = await prisma.productBatch.findMany({
    where: { distributorId },
    include: { product: true },
    orderBy: { expiryDate: "asc" }
  });

  res.json(batches);
};