import { Router } from "express";
import { prisma } from "../../core/db/prisma";
import { tenantMiddleware } from "../../core/tenant/tenant.middleware";
import { authenticate } from "../../middleware/auth.middleware";
import { createProduct } from "./product.controller";

const router = Router();

router.post("/", authenticate, tenantMiddleware, createProduct);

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