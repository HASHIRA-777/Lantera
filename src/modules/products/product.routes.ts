import { Router } from "express";
import { prisma } from "../../core/db/prisma";


const router = Router();

/* CREATE PRODUCT */
router.post("/", async (req, res) => {
  try {
    const distributorId = req.headers["x-distributor-id"];

    const { name, manufacturer, ptr, mrp } = req.body;

    if (!name || !manufacturer || !ptr || !mrp) {
      return res.status(400).json({
        error: "Missing required fields",
        body: req.body
      });
    }

    const product = await prisma.product.create({
      data: {
        name,              // ✅ FIXED
        manufacturer,
        ptr: Number(ptr),
        mrp: Number(mrp),
        distributorId: String(distributorId)
      }
    });

    res.json(product);

  } catch (err: any) {
    res.status(500).json({
      error: err.message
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