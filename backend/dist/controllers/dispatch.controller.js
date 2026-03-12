"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dispatchBatch = void 0;
const dispatch_service_1 = require("../services/dispatch.service");
const dispatchBatch = async (req, res) => {
    try {
        const { batchId } = req.params;
        const result = await (0, dispatch_service_1.completeDispatch)(batchId);
        res.json(result);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Dispatch failed",
            error
        });
    }
};
exports.dispatchBatch = dispatchBatch;
