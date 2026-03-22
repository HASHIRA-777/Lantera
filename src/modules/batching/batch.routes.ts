import { Router } from "express";

import {
  createBatch,
  getBatches,
  getSingleBatch,
  changeBatchStatus
} from "./batch.controller";

const router = Router();

/* ===============================
   CREATE BATCH
================================ */

router.post("/", createBatch);

/* ===============================
   GET ALL BATCHES
================================ */

router.get("/", getBatches);

/* ===============================
   GET SINGLE BATCH
================================ */

router.get("/:id", getSingleBatch);

/* ===============================
   UPDATE STATUS
================================ */

router.patch("/:id/status", changeBatchStatus);

export default router;