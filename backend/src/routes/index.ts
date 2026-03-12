import { Router } from "express";

import authRoutes from "../modules/auth/auth.routes";
import distributorRoutes from "../modules/retailers/distributor.routes";
import orderRoutes from "../modules/orders/order.routes";
import batchRoutes from "../modules/batching/batch.routes";
import picklistRoutes from "../modules/warehouse/picklist.routes";
import warehouseRoutes from "../modules/warehouse/warehouse.routes";
import dispatchRoutes from "../modules/warehouse/dispatch.routes";
import invoiceRoutes from "../modules/finance/invoice.routes";
import ledgerRoutes from "../modules/finance/ledger.routes";
import productRoutes from "../modules/inventory/product.routes";

const router = Router();

/* Test router */
router.get("/test", (_req, res) => {
  res.send("Router working");
});

/* Auth */
router.use("/auth", authRoutes);

/* Distributor */
router.use("/distributor", distributorRoutes);

/* Orders */
router.use("/orders", orderRoutes);

/* Batching */
router.use("/batch", batchRoutes);

/* Picklists */
router.use("/picklist", picklistRoutes);

/* Warehouse */
router.use("/warehouse", warehouseRoutes);

/* Dispatch */
router.use("/dispatch", dispatchRoutes);

/* Finance */
router.use("/invoice", invoiceRoutes);
router.use("/ledger", ledgerRoutes);

/* Inventory */
router.use("/products", productRoutes);

export default router;