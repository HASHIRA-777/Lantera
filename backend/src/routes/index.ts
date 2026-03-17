import { Router } from "express";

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

import paymentRoutes from "../modules/finance/payment.routes";

const router = Router();

router.get("/test", (_req, res) => {
  res.send("Router is working");
});

router.use("/auth", authRoutes);
router.use("/inventory/products", inventoryProductRoutes);
router.use("/orders", orderRoutes);

router.use("/ledger", ledgerRoutes);
router.use("/invoice", invoiceRoutes);

router.use("/batch", batchRoutes);
router.use("/inventory", inventoryBatchRoutes);

router.use("/picklist", picklistRoutes);
router.use("/warehouse", warehouseRoutes);
router.use("/dispatch", dispatchRoutes);

router.use("/retailers", distributorRoutes);

router.use("/debug", debugRoutes);

router.use("/whatsapp", whatsappRoutes)

router.use("/products", productRoutes)

router.use("/payments", paymentRoutes);

export default router;