import { Router } from "express";
import { prisma } from "../../core/db/prisma";

const router = Router();

/* ===============================
   GET ALL BATCHES
================================ */

router.get("/", async (req, res) => {
  try {
    const distributorId = req.headers["x-distributor-id"] as string;

    if (!distributorId) {
      return res.status(400).json({
        error: "Missing distributor id"
      });
    }

    const batches = await prisma.dispatchBatch.findMany({
      where: { distributorId },
      orderBy: { createdAt: "desc" },
      include: {
        orders: true
      }
    });

    res.json(batches);

  } catch (err: any) {
    res.status(500).json({
      error: "Failed to fetch batches"
    });
  }
});

/* ===============================
   CREATE BATCH (MANUAL - OPTIONAL)
================================ */

router.post("/", async (req, res) => {
  try {
    const distributorId = req.headers["x-distributor-id"] as string;

    const batch = await prisma.dispatchBatch.create({
      data: {
        distributorId,
        status: "PENDING"
      }
    });

    res.json({
      message: "Batch created successfully",
      batchId: batch.id
    });

  } catch (err: any) {
    res.status(500).json({
      error: "Failed to create batch"
    });
  }
});

export default router;