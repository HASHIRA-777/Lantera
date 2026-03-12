"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generatePicklist = void 0;
const picklist_service_1 = require("../services/picklist.service");
const generatePicklist = async (req, res) => {
    try {
        const { batchId } = req.params;
        const picklist = await (0, picklist_service_1.buildPicklist)(batchId);
        res.json(picklist);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate picklist' });
    }
};
exports.generatePicklist = generatePicklist;
