import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { tenantMiddleware } from "../core/tenant/tenant.middleware";

import authRoutes from "../modules/auth/auth.routes";
import inventoryProductRoutes from "../modules/inventory/product.routes";
import orderRoutes from "../modules/orders/order.routes";

import ledgerRoutes from "../modules/finance/ledger.routes";
import invoiceRoutes from "../modules/finance/invoice.routes";

import batchRoutes from "../modules/batching/batch.routes";

import picklistRoutes from "../modules/warehouse/picklist.routes";
import warehouseRoutes from "../modules/warehouse/warehouse.routes";
import dispatchRoutes from "../modules/warehouse/dispatch.routes";

import distributorRoutes from "../modules/retailers/distributor.routes";

import debugRoutes from "./debug.routes";

import whatsappRoutes from "../modules/whatsapp/whatsapp.routes"

import productRoutes from "../modules/products/product.routes"

import inventoryBatchRoutes from "../modules/inventory/batch.routes";

const router = Router();

console.log("ROUTES FILE LOADED");

router.get("/test", (_req, res) => {
  res.send("Router is working");
});

/* ===============================
    PUBLIC ROUTES
================================ */
router.use("/auth", (req, res, next) => {
  console.log("AUTH BASE HIT");
  next();
}, authRoutes);;
router.use("/whatsapp", whatsappRoutes)
router.use("/debug", debugRoutes);
/* ===============================
    PROTECTED ROUTES
================================ */
router.use("/orders", authenticate, tenantMiddleware, orderRoutes);
router.use("/picklist", authenticate, tenantMiddleware, picklistRoutes);
router.use("/batch", authenticate, tenantMiddleware, batchRoutes);
router.use("/inventory/products", authenticate, tenantMiddleware,  inventoryProductRoutes);
router.use("/ledger", authenticate, tenantMiddleware, ledgerRoutes);
router.use("/invoice",authenticate, tenantMiddleware, invoiceRoutes);
router.use("/inventory", authenticate, tenantMiddleware, inventoryBatchRoutes);
router.use("/warehouse", authenticate, tenantMiddleware, warehouseRoutes);
router.use("/dispatch", authenticate, tenantMiddleware, dispatchRoutes);
router.use("/products", authenticate, tenantMiddleware, productRoutes)
router.use("/retailers", authenticate, tenantMiddleware, distributorRoutes);

export default router;