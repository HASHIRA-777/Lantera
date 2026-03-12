"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachInvoiceController = void 0;
const invoice_service_1 = require("../services/invoice.service");
const attachInvoiceController = async (req, res) => {
    try {
        const { batchId, invoiceNumber, invoiceValue } = req.body;
        const result = await (0, invoice_service_1.attachInvoice)(batchId, invoiceNumber, invoiceValue);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({
            message: "Invoice attachment failed",
            error: error.message
        });
    }
};
exports.attachInvoiceController = attachInvoiceController;
