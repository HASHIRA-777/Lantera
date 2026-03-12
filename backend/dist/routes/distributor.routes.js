"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const distributor_controller_1 = require("../controllers/distributor.controller");
const router = (0, express_1.Router)();
console.log("Distributor routes loaded");
router.get('/queue', distributor_controller_1.getQueue);
exports.default = router;
