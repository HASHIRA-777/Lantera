import { Router } from "express";
import { prisma } from "../core/db/prisma";

const router = Router();

router.get("/retailer", async (_req, res) => {
  const r = await prisma.retailer.findFirst();
  res.json(r);
});

router.get("/products", async (_req, res) => {
  const p = await prisma.product.findMany();
  res.json(p);
});

export default router;