import { Router } from "express";
import { prisma } from "../../core/db/prisma";

const router = Router();

/* ===============================
   CREATE RETAILER
================================ */

router.post("/", async (req: any, res: any) => {
  try {
    const distributorId = req.headers["x-distributor-id"];
    const { id, name, phone, creditLimit } = req.body;

    if (!id || !name || !phone) {
      return res.status(400).json({
        error: "Missing required fields"
      });
    }

    // ✅ CHECK IF EXISTS (IDEMPOTENT)
    const existing = await prisma.retailer.findUnique({
      where: { id }
    });

    if (existing) {
      return res.json({
        message: "Retailer already exists",
        retailer: existing
      });
    }

    const retailer = await prisma.retailer.create({
      data: {
        id,
        name,
        phone,
        creditLimit: creditLimit || 0,
        distributorId
      }
    });

    res.json(retailer);

  } catch (err: any) {
    res.status(500).json({
      error: "Failed to create retailer",
      details: err.message
    });
  }
});

/* ===============================
   GET RETAILERS
================================ */

router.get("/", async (req: any, res: any) => {
  try {
    const distributorId = req.headers["x-distributor-id"];

    const retailers = await prisma.retailer.findMany({
      where: { distributorId }
    });

    res.json(retailers);

  } catch (err) {
    res.status(500).json({
      error: "Failed to fetch retailers"
    });
  }
});

export default router;