"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const order_controller_1 = require("../controllers/order.controller");
const router = (0, express_1.Router)();
// Distributor dashboard orders
router.get("/", order_controller_1.getDistributorOrders);
// Retailer order history
router.get("/retailer/:id", order_controller_1.getRetailerOrders);
// Create new order
router.post("/", order_controller_1.createOrder);
// Update order status
router.patch("/:id/status", order_controller_1.updateOrderStatus);
exports.default = router;
