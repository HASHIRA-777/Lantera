import { Router } from "express";
import { attachInvoiceController } from "./invoice.controller";

const router = Router();

router.post("/attach", attachInvoiceController);

export default router;