"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    // PRODUCTS
    const product1 = await prisma.product.create({
        data: {
            name: "Dolo 650 Tablet",
            manufacturer: "Micro Labs",
            ptr: 25.5,
            stock: "500"
        }
    });
    const product2 = await prisma.product.create({
        data: {
            name: "Crocin Advance",
            manufacturer: "GSK",
            ptr: 14.2,
            stock: "300"
        }
    });
    // RETAILER
    const retailer = await prisma.retailer.upsert({
        where: { id: "r1" },
        update: {},
        create: {
            id: "r1",
            name: "Wellmed",
            phone: "9372837269",
            creditLimit: 100000,
            outstanding: 65000
        }
    });
    // BATCH
    const batch = await prisma.dispatchBatch.create({
        data: {}
    });
    // ORDER
    const order = await prisma.order.create({
        data: {
            retailerId: retailer.id,
            batchId: batch.id,
            status: "pending",
            paymentStatus: "pay_later",
            totalValue: 654.0,
            dispatchSlot: "morning"
        }
    });
    // ORDER ITEMS
    await prisma.orderItem.createMany({
        data: [
            {
                orderId: order.id,
                productId: product1.id,
                quantity: 20,
                price: 25.5
            },
            {
                orderId: order.id,
                productId: product2.id,
                quantity: 10,
                price: 14.2
            }
        ]
    });
    // Product Batch
    await prisma.productBatch.createMany({
        data: [
            {
                productId: product1.id,
                batchNo: "DL23A12",
                expiryDate: new Date("2026-05-01"),
                quantity: 500
            },
            {
                productId: product2.id,
                batchNo: "CR24B02",
                expiryDate: new Date("2025-11-01"),
                quantity: 300
            }
        ]
    });
    console.log("Seed completed successfully");
}
main()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
