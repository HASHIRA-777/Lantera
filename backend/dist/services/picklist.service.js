"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPicklist = void 0;
const prisma_1 = require("../db/prisma");
const buildPicklist = async (batchId) => {
    const existing = await prisma_1.prisma.picklist.findFirst({
        where: { batchId }
    });
    if (existing) {
        return prisma_1.prisma.picklistItem.findMany({
            where: { picklistId: existing.id },
            include: { product: true }
        });
    }
    // 1️⃣ aggregate order items
    const groupedItems = await prisma_1.prisma.orderItem.groupBy({
        by: ['productId'],
        where: {
            order: {
                batchId: batchId,
                status: 'pending'
            }
        },
        _sum: {
            quantity: true
        }
    });
    // 2️⃣ create picklist record
    const picklist = await prisma_1.prisma.picklist.create({
        data: {
            batchId: batchId
        }
    });
    // 3️⃣ create picklist items
    const picklistItems = await Promise.all(groupedItems.map(item => prisma_1.prisma.picklistItem.create({
        data: {
            picklistId: picklist.id,
            productId: item.productId,
            requiredQty: item._sum.quantity || 0
        }
    })));
    // 4️⃣ fetch product names
    const products = await prisma_1.prisma.product.findMany({
        where: { id: { in: groupedItems.map(i => i.productId) } },
        select: { id: true, name: true }
    });
    // 5️⃣ format response
    const result = picklistItems.map(item => {
        const product = products.find(p => p.id === item.productId);
        return {
            picklistItemId: item.id,
            productId: item.productId,
            productName: product?.name || "Unknown Product",
            requiredQty: item.requiredQty,
            pickedQty: item.pickedQty
        };
    });
    return result;
};
exports.buildPicklist = buildPicklist;
