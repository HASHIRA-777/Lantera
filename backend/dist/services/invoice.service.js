"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attachInvoice = void 0;
const prisma_1 = require("../db/prisma");
const attachInvoice = async (batchId, invoiceNumber, invoiceValue) => {
    const batch = await prisma_1.prisma.dispatchBatch.findUnique({
        where: { id: batchId }
    });
    if (!batch) {
        throw new Error("Batch not found");
    }
    await prisma_1.prisma.dispatchBatch.update({
        where: { id: batchId },
        data: {
            invoiceNumber,
            invoiceValue,
            invoiceDate: new Date()
        }
    });
    return {
        message: "Invoice attached successfully"
    };
};
exports.attachInvoice = attachInvoice;
