import { Router } from "express";

import authRoutes from "./auth.routes";
import productRoutes from "./product.routes";
import orderRoutes from "./order.routes";
import ledgerRoutes from "./ledger.routes";
import picklistRoutes from "./picklist.routes";
import batchRoutes from "./batch.routes";

const router = Router();

// test route
router.get("/test", (req, res) => {
  res.send("Router is working");
});

router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/ledger", ledgerRoutes);
router.use("/orders/picklist", picklistRoutes);
router.use("/orders/merge", batchRoutes);
router.use("/orders", orderRoutes);

export default router;