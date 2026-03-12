"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_fetch_1 = __importDefault(require("node-fetch"));
const prisma_1 = require("../src/db/prisma");
async function runFullCheck() {
    console.log("\n==============================");
    console.log(" LANTERA FULL SYSTEM CHECK ");
    console.log("==============================\n");
    /*
    ==============================
    DATABASE STRUCTURE CHECK
    ==============================
    */
    console.log("📦 DATABASE COUNTS\n");
    const products = await prisma_1.prisma.product.count();
    const batches = await prisma_1.prisma.productBatch.count();
    const retailers = await prisma_1.prisma.retailer.count();
    const orders = await prisma_1.prisma.order.count();
    const orderItems = await prisma_1.prisma.orderItem.count();
    const dispatchBatches = await prisma_1.prisma.dispatchBatch.count();
    const picklists = await prisma_1.prisma.picklist.count();
    const picklistItems = await prisma_1.prisma.picklistItem.count();
    const stockMovements = await prisma_1.prisma.stockMovement.count();
    console.log("Products:", products);
    console.log("Product Batches:", batches);
    console.log("Retailers:", retailers);
    console.log("Orders:", orders);
    console.log("Order Items:", orderItems);
    console.log("Dispatch Batches:", dispatchBatches);
    console.log("Picklists:", picklists);
    console.log("Picklist Items:", picklistItems);
    console.log("Stock Movements:", stockMovements);
    /*
    ==============================
    INVENTORY RELATION CHECK
    ==============================
    */
    console.log("\n📦 INVENTORY RELATION CHECK\n");
    const productData = await prisma_1.prisma.product.findMany({
        include: { batches: true }
    });
    for (const p of productData) {
        console.log(`Product: ${p.name} | Batches: ${p.batches.length}`);
    }
    /*
    ==============================
    DISPATCH BATCH CHECK
    ==============================
    */
    console.log("\n🚚 DISPATCH BATCH CHECK\n");
    const batchesData = await prisma_1.prisma.dispatchBatch.findMany({
        include: {
            orders: {
                include: { items: true }
            }
        }
    });
    for (const b of batchesData) {
        let totalItems = 0;
        for (const order of b.orders) {
            totalItems += order.items.length;
        }
        console.log(`Batch ${b.id}`);
        console.log(`Orders: ${b.orders.length}`);
        console.log(`Total order items: ${totalItems}\n`);
    }
    /*
    ==============================
    PICKLIST CHECK
    ==============================
    */
    console.log("\n📋 PICKLIST CHECK\n");
    const picklistData = await prisma_1.prisma.picklist.findMany({
        include: {
            items: {
                include: { product: true }
            }
        }
    });
    for (const p of picklistData) {
        console.log(`Picklist ${p.id}`);
        for (const item of p.items) {
            console.log(`${item.product.name} | required:${item.requiredQty} picked:${item.pickedQty}`);
            if (item.pickedQty > item.requiredQty) {
                console.log("❌ ERROR: pickedQty exceeds requiredQty");
            }
        }
        console.log("");
    }
    /*
    ==============================
    API TEST
    ==============================
    */
    console.log("\n🌐 API CHECK\n");
    if (batchesData.length > 0) {
        const batchId = batchesData[0].id;
        try {
            const response = await (0, node_fetch_1.default)(`http://localhost:5000/api/picklist/generate/${batchId}`, { method: "POST" });
            const data = await response.json();
            console.log("Picklist API status:", response.status);
            console.log("Items returned:", data.length);
        }
        catch (err) {
            console.log("❌ API request failed:", err);
        }
    }
    /*
    ==============================
    STOCK MOVEMENT CHECK
    ==============================
    */
    console.log("\n📊 STOCK MOVEMENT CHECK\n");
    const movements = await prisma_1.prisma.stockMovement.findMany();
    if (movements.length === 0) {
        console.log("⚠️ No stock movements recorded");
    }
    for (const m of movements) {
        console.log(`Batch:${m.batchId} | Qty:${m.quantity} | Type:${m.type}`);
    }
    /*
    ==============================
    SYSTEM HEALTH CHECK
    ==============================
    */
    console.log("\n🧠 SYSTEM HEALTH SUMMARY\n");
    if (products === 0)
        console.log("❌ No products found");
    if (retailers === 0)
        console.log("❌ No retailers found");
    if (orders === 0)
        console.log("❌ No orders found");
    if (picklists === 0)
        console.log("⚠️ No picklists generated");
    console.log("\n✅ SYSTEM CHECK COMPLETE\n");
}
runFullCheck()
    .catch(console.error)
    .finally(() => prisma_1.prisma.$disconnect());
