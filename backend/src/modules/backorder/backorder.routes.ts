import { Router } from "express";
import { getBackorders, retryBackorder } from "./backorder.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../core/tenant/tenant.middleware"; // ✅ ADD THIS

const router = Router();

// 🔒 Protected + Tenant-aware
router.get("/", authenticate, tenantMiddleware, getBackorders);
router.post("/retry/:orderId", authenticate, tenantMiddleware, retryBackorder);

export default router;