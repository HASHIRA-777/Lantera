"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dispatch_controller_1 = require("../controllers/dispatch.controller");
const router = (0, express_1.Router)();
router.patch("/complete/:batchId", dispatch_controller_1.dispatchBatch);
exports.default = router;
