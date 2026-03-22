import { Router } from "express";

import {
  createOrder,
  createManualOrder,
  getRetailerOrders,
  getDistributorOrders,
  updateOrderStatus
} from "./order.controller";

const router = Router();

/* ===============================
   ORDER ROUTES
================================ */

router.get("/", (req, res) => getDistributorOrders(req as any, res));

router.get("/retailer/:id", (req, res) =>
  getRetailerOrders(req as any, res)
);

router.post("/", (req, res) => createOrder(req as any, res));

router.patch("/:id/status", (req, res) =>
  updateOrderStatus(req as any, res)
);

router.post("/manual", (req, res) =>
  createManualOrder(req as any, res)
);

export default router;