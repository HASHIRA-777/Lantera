import { Router } from "express";
import { recordPaymentController } from "./payment.controller";

const router = Router();

router.post("/", recordPaymentController);

export default router;