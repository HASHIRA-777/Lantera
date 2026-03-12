"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processOrderMerge = void 0;
const prisma_1 = require("../db/prisma");
const processOrderMerge = async (orderIds) => {
    return await prisma_1.prisma.$transaction(async (tx) => {
        const batch = await tx.dispatchBatch.create({
            data: {}
        });
        await tx.order.updateMany({
            where: {
                id: { in: orderIds }
            },
            data: {
                batchId: batch.id,
                status: 'MERGED'
            }
        });
        const updatedBatch = await tx.dispatchBatch.findUnique({
            where: { id: batch.id },
            include: { orders: true }
        });
        return updatedBatch;
    });
};
exports.processOrderMerge = processOrderMerge;
