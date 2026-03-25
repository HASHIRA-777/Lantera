import { Router } from "express";
import {
  createBatch,
  createProductBatch,
  getBatches,
  getSingleBatch,
  changeBatchStatus
} from "./batch.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../core/tenant/tenant.middleware";

const router = Router();

/* ===============================
   CREATE DISPATCH BATCH (ORDERS)
================================ */
router.post("/", authenticate, tenantMiddleware, createBatch);

/* ===============================
   CREATE PRODUCT BATCH (STOCK)
================================ */
router.post("/stock", authenticate, tenantMiddleware, createProductBatch);

/* ===============================
   GET ALL BATCHES
================================ */
router.get("/", authenticate, tenantMiddleware, getBatches);

/* ===============================
   GET SINGLE BATCH
================================ */
router.get("/:id", authenticate, tenantMiddleware, getSingleBatch);

/* ===============================
   UPDATE STATUS
================================ */
router.patch("/:id/status", authenticate, tenantMiddleware, changeBatchStatus);

export default router;