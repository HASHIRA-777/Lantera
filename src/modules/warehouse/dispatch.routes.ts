import { Router } from "express";
import { dispatchBatch } from "./dispatch.controller";

const router = Router();

router.patch("/complete/:batchId", dispatchBatch);

export default router;