"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ledger_controller_1 = require("../controllers/ledger.controller");
const router = (0, express_1.Router)();
router.get('/:retailerId', ledger_controller_1.getOutstanding);
exports.default = router;
