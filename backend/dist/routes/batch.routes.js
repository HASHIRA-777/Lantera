"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const batch_controller_1 = require("../controllers/batch.controller");
const router = (0, express_1.Router)();
router.get("/test", (req, res) => {
    res.send("Batch routes working");
});
router.get("/", batch_controller_1.listBatches);
router.post("/create", batch_controller_1.createBatch);
router.post("/merge", batch_controller_1.mergeOrdersToBatch);
router.get("/:id/orders", batch_controller_1.getBatchOrders);
router.get("/:id/picklist", batch_controller_1.getPicklist);
router.patch("/:id/status", batch_controller_1.changeBatchStatus);
exports.default = router;
