import { Router } from "express";
import { prisma } from "../../core/db/prisma";

const router = Router();

/* ===============================
   CREATE INVENTORY BATCH
================================ */

router.post("/", async (req, res) => {
  try {
    const distributorId = req.headers["x-distributor-id"] as string;

    if (!distributorId) {
      return res.status(400).json({
        error: "Missing distributor id"
      });
    }

    const { productId, batchNo, expiryDate, quantity } = req.body;

    if (!productId || !batchNo || !expiryDate || !quantity) {
      return res.status(400).json({
        error: "Missing required fields",
        body: req.body
      });
    }

    const batch = await prisma.productBatch.create({
      data: {
        productId,
        batchNo,
        expiryDate: new Date(expiryDate),
        quantity: Number(quantity),
        distributorId
      }
    });

    res.json(batch);

  } catch (err: any) {
    res.status(500).json({
      error: "Failed to create inventory batch",
      details: err.message
    });
  }
});

/* ===============================
   GET INVENTORY
================================ */

router.get("/", async (req, res) => {
  try {
    const distributorId = req.headers["x-distributor-id"] as string;

    const batches = await prisma.productBatch.findMany({
      where: { distributorId },
      orderBy: { createdAt: "desc" }
    });

    res.json(batches);

  } catch (err: any) {
    res.status(500).json({
      error: "Failed to fetch inventory"
    });
  }
});

export default router;