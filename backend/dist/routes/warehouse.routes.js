"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const warehouse_controller_1 = require("../controllers/warehouse.controller");
const router = (0, express_1.Router)();
router.patch("/pick/:id", warehouse_controller_1.pickItemController);
router.post("/execute/:id", warehouse_controller_1.executePicklistController);
exports.default = router;
