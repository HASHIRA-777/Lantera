import { Router } from "express";
import { attachInvoiceController } from "../controllers/invoice.controller";

const router = Router();

router.post("/attach", attachInvoiceController);

export default router;