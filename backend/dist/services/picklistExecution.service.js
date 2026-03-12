"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executePicklist = void 0;
const prisma_1 = require("../db/prisma");
const executePicklist = async (picklistId) => {
    const items = await prisma_1.prisma.picklistItem.findMany({
        where: { picklistId },
        include: {
            product: {
                include: {
                    batches: {
                        orderBy: { expiryDate: "asc" }
                    }
                }
            }
        }
    });
    for (const item of items) {
        let remaining = item.requiredQty;
        for (const batch of item.product.batches) {
            if (remaining <= 0)
                break;
            const pickQty = Math.min(batch.quantity, remaining);
            await prisma_1.prisma.productBatch.update({
                where: { id: batch.id },
                data: { quantity: batch.quantity - pickQty }
            });
            await prisma_1.prisma.stockMovement.create({
                data: {
                    batchId: batch.id,
                    quantity: -pickQty,
                    type: "PICK",
                    reference: `picklist:${picklistId}`
                }
            });
            remaining -= pickQty;
        }
        await prisma_1.prisma.picklistItem.update({
            where: { id: item.id },
            data: { pickedQty: item.requiredQty }
        });
    }
};
exports.executePicklist = executePicklist;
