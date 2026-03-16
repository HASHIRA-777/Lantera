import { Router } from "express";
import { prisma } from "../../core/db/prisma";

const router = Router();

/*
 ADD INVENTORY BATCH
*/
router.post("/batches", async (req: any, res) => {

  try {

    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    const { productId, batchNo, expiryDate, quantity } = req.body;

    const batch = await prisma.productBatch.create({
      data: {
        productId,
        batchNo,
        expiryDate: new Date(expiryDate),
        quantity,
        distributorId
      }
    });

    res.json(batch);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to create inventory batch"
    });

  }

});

/*
 GET INVENTORY BATCHES
*/
router.get("/batches", async (req: any, res) => {

  try {

    const distributorId = req.tenant?.distributorId;

    const batches = await prisma.productBatch.findMany({
      where: { distributorId }
    });

    res.json(batches);

  } catch (error) {

    res.status(500).json({
      error: "Failed to fetch batches"
    });

  }

});

export default router;