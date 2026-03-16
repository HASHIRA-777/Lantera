import { Router } from "express";
import { prisma } from "../../core/db/prisma";

const router = Router();

/* CREATE PRODUCT */
router.post("/", async (req, res) => {
  try {

    const distributorId = req.headers["x-distributor-id"] as string;

    const { name, manufacturer, ptr, mrp } = req.body;

    const product = await prisma.product.create({
      data: {
        name,
        manufacturer,
        ptr,
        mrp,
        distributorId
      }
    });

    res.json(product);

  } catch (error) {

    console.error("PRODUCT CREATE ERROR:", error);

    res.status(500).json({
      error: String(error)
    });

  }
});

/* GET PRODUCTS */
router.get("/", async (req, res) => {

  const distributorId = req.headers["x-distributor-id"] as string;

  const products = await prisma.product.findMany({
    where: { distributorId }
  });

  res.json(products);

});

export default router;