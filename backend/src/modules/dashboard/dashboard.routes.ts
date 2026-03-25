import { Router } from "express";
import { getDashboard } from "./dashboard.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../core/tenant/tenant.middleware";

const router = Router();

router.get("/", authenticate, tenantMiddleware, getDashboard);

export default router;