import { Router } from "express";

import authRoutes from "../modules/auth/auth.routes";
import orderRoutes from "../modules/orders/order.routes";

import ledgerRoutes from "../modules/finance/ledger.routes";
import invoiceRoutes from "../modules/finance/invoice.routes";
import paymentRoutes from "../modules/finance/payment.routes";

import batchRoutes from "../modules/batching/batch.routes";

import picklistRoutes from "../modules/warehouse/picklist.routes";
import warehouseRoutes from "../modules/warehouse/warehouse.routes";
import dispatchRoutes from "../modules/warehouse/dispatch.routes";

import distributorRoutes from "../modules/retailers/distributor.routes";

import productRoutes from "../modules/products/product.routes";
import inventoryBatchRoutes from "../modules/inventory/batch.routes";

import whatsappRoutes from "../modules/whatsapp/whatsapp.routes";

const router = Router();

/* ===============================
   TEST
================================ */

router.get("/test", (_req, res) => {
  res.send("Router working");
});

/* ===============================
   CORE
================================ */

router.use("/auth", authRoutes);
router.use("/orders", orderRoutes);

/* ===============================
   INVENTORY + PRODUCTS
================================ */

router.use("/products", productRoutes);
router.use("/inventory", inventoryBatchRoutes);

/* ===============================
   FINANCE
================================ */

router.use("/ledger", ledgerRoutes);
router.use("/invoice", invoiceRoutes);
router.use("/payments", paymentRoutes);

/* ===============================
   BATCHING
================================ */

router.use("/batch", batchRoutes);

/* ===============================
   WAREHOUSE
================================ */

router.use("/picklist", picklistRoutes);
router.use("/warehouse", warehouseRoutes);
router.use("/dispatch", dispatchRoutes);

/* ===============================
   RETAILERS
================================ */

router.use("/retailers", distributorRoutes);

/* ===============================
   WHATSAPP
================================ */

router.use("/whatsapp", whatsappRoutes);

export default router;