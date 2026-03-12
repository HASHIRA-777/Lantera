"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executePicklistController = exports.pickItemController = void 0;
const warehouse_service_1 = require("../services/warehouse.service");
/* ===============================
  PICK SINGLE ITEM
================================ */
const pickItemController = async (req, res) => {
    try {
        const picklistItemId = Number(req.params.id);
        const { pickedQty } = req.body;
        const result = await (0, warehouse_service_1.pickItem)(picklistItemId, pickedQty);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({
            message: "Picking failed",
            error: error.message
        });
    }
};
exports.pickItemController = pickItemController;
/* ===============================
  EXECUTE FULL PICKLIST
================================ */
const executePicklistController = async (req, res) => {
    try {
        const picklistId = Number(req.params.id);
        const result = await (0, warehouse_service_1.executePicklist)(picklistId);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({
            message: "Execution failed",
            error: error.message
        });
    }
};
exports.executePicklistController = executePicklistController;
