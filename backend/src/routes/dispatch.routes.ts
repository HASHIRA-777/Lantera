import { Router } from "express";
import { dispatchBatch } from "../controllers/dispatch.controller";

const router = Router();

router.patch("/complete/:batchId", dispatchBatch);

export default router;