"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.executePicklist = exports.pickItem = void 0;
const prisma_1 = require("../db/prisma");
/* ===============================
   PICK SINGLE ITEM
================================ */
const pickItem = async (picklistItemId, pickedQty) => {
    const item = await prisma_1.prisma.picklistItem.findUnique({
        where: { id: picklistItemId },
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
    if (!item) {
        throw new Error("Picklist item not found");
    }
    if (pickedQty > item.requiredQty) {
        throw new Error("Picked quantity exceeds required quantity");
    }
    let remaining = pickedQty;
    for (const batch of item.product.batches) {
        if (remaining <= 0)
            break;
        const deduction = Math.min(batch.quantity, remaining);
        await prisma_1.prisma.productBatch.update({
            where: { id: batch.id },
            data: {
                quantity: batch.quantity - deduction
            }
        });
        await prisma_1.prisma.stockMovement.create({
            data: {
                batchId: batch.id,
                quantity: -deduction,
                type: "PICK",
                reference: `picklistItem:${picklistItemId}`
            }
        });
        remaining -= deduction;
    }
    if (remaining > 0) {
        throw new Error("Not enough stock in batches");
    }
    const updated = await prisma_1.prisma.picklistItem.update({
        where: { id: picklistItemId },
        data: {
            pickedQty: pickedQty
        }
    });
    const picklist = await prisma_1.prisma.picklist.findUnique({
        where: { id: item.picklistId },
        include: { items: true }
    });
    if (picklist) {
        const allPicked = picklist.items.every(i => i.pickedQty >= i.requiredQty);
        if (allPicked) {
            await prisma_1.prisma.dispatchBatch.update({
                where: { id: picklist.batchId },
                data: { status: "READY" }
            });
        }
    }
    return updated;
};
exports.pickItem = pickItem;
/* ===============================
   EXECUTE FULL PICKLIST
================================ */
const executePicklist = async (picklistId) => {
    const picklist = await prisma_1.prisma.picklist.findUnique({
        where: { id: picklistId },
        include: {
            items: {
                include: {
                    product: {
                        include: {
                            batches: {
                                orderBy: { expiryDate: "asc" }
                            }
                        }
                    }
                }
            }
        }
    });
    if (!picklist) {
        throw new Error("Picklist not found");
    }
    for (const item of picklist.items) {
        let remaining = item.requiredQty;
        for (const batch of item.product.batches) {
            if (remaining <= 0)
                break;
            const deduction = Math.min(batch.quantity, remaining);
            await prisma_1.prisma.productBatch.update({
                where: { id: batch.id },
                data: {
                    quantity: batch.quantity - deduction
                }
            });
            await prisma_1.prisma.stockMovement.create({
                data: {
                    batchId: batch.id,
                    quantity: -deduction,
                    type: "PICK",
                    reference: `picklist:${picklistId}`
                }
            });
            remaining -= deduction;
        }
        if (remaining > 0) {
            throw new Error(`Not enough stock for product ${item.product.name}`);
        }
        await prisma_1.prisma.picklistItem.update({
            where: { id: item.id },
            data: {
                pickedQty: item.requiredQty
            }
        });
    }
    await prisma_1.prisma.dispatchBatch.update({
        where: { id: picklist.batchId },
        data: { status: "READY" }
    });
    return {
        message: "Picklist executed successfully"
    };
};
exports.executePicklist = executePicklist;
