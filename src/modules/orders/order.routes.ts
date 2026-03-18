import { Router } from "express";

import {
  createOrder,
  getOrders,
  updateOrderStatus,
  approveOrder   // ✅ FIX: added
} from "./order.controller";

const router = Router();

/* ===============================
   CREATE ORDER
================================ */

router.post("/", createOrder);

/* ===============================
   GET ORDERS
================================ */

router.get("/", getOrders);

/* ===============================
   UPDATE STATUS
================================ */

router.patch("/:id/status", updateOrderStatus);

/* ===============================
   APPROVE ORDER (NEW)
================================ */

router.post("/approve/:id", approveOrder); // ✅ better API design

export default router;