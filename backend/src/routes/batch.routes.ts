import { Router } from "express";
import {
  createBatch,
  listBatches,
  getPicklist,
  changeBatchStatus,
  mergeOrdersToBatch,
  getBatchOrders
} from "../controllers/batch.controller";

const router = Router();

router.get("/test", (req, res) => {
  res.send("Batch routes working");
});

router.get("/", listBatches);

router.post("/create", createBatch);

router.post("/merge", mergeOrdersToBatch);

router.get("/:id/orders", getBatchOrders);

router.get("/:id/picklist", getPicklist);

router.patch("/:id/status", changeBatchStatus);

export default router;