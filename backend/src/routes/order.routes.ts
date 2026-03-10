import { Router } from "express";
import {
  createOrder,
  getRetailerOrders,
  getDistributorOrders,
  updateOrderStatus
} from "../controllers/order.controller";

const router = Router();

// Distributor dashboard orders
router.get("/", getDistributorOrders);

// Retailer order history
router.get("/retailer/:id", getRetailerOrders);

// Create new order
router.post("/", createOrder);

// Update order status
router.patch("/:id/status", updateOrderStatus);

export default router;