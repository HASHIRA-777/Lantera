"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const node_fetch_1 = __importDefault(require("node-fetch"));
const prisma = new client_1.PrismaClient();
async function runAudit() {
    console.log(`
==============================
 LANTERA MASTER SYSTEM AUDIT
==============================
`);
    //
    // DATABASE COUNTS
    //
    console.log("\n📦 DATABASE COUNTS\n");
    const products = await prisma.product.count();
    const batches = await prisma.productBatch.count();
    const retailers = await prisma.retailer.count();
    const orders = await prisma.order.count();
    const orderItems = await prisma.orderItem.count();
    const dispatchBatches = await prisma.dispatchBatch.count();
    const picklists = await prisma.picklist.count();
    const picklistItems = await prisma.picklistItem.count();
    const stockMovements = await prisma.stockMovement.count();
    console.log("Products:", products);
    console.log("Product Batches:", batches);
    console.log("Retailers:", retailers);
    console.log("Orders:", orders);
    console.log("Order Items:", orderItems);
    console.log("Dispatch Batches:", dispatchBatches);
    console.log("Picklists:", picklists);
    console.log("Picklist Items:", picklistItems);
    console.log("Stock Movements:", stockMovements);
    //
    // PRODUCT INVENTORY CHECK
    //
    console.log("\n📦 INVENTORY RELATION CHECK\n");
    const productInventory = await prisma.product.findMany({
        include: { batches: true }
    });
    for (const p of productInventory) {
        console.log(`Product: ${p.name} | Batches: ${p.batches.length}`);
    }
    //
    // DISPATCH BATCH CHECK
    //
    console.log("\n🚚 DISPATCH BATCH CHECK\n");
    const batchData = await prisma.dispatchBatch.findMany({
        include: {
            orders: {
                include: { items: true }
            }
        }
    });
    for (const b of batchData) {
        let totalItems = 0;
        for (const o of b.orders) {
            totalItems += o.items.length;
        }
        console.log(`Batch ${b.id}`);
        console.log(`Orders: ${b.orders.length}`);
        console.log(`Total order items: ${totalItems}\n`);
    }
    //
    // PICKLIST TABLE CHECK
    //
    console.log("\n📋 PICKLIST CHECK\n");
    const picklistData = await prisma.picklist.findMany({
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
        }
        console.log("");
    }
    //
    // API CHECK
    //
    console.log("\n🌐 API CHECK\n");
    try {
        const batches = await prisma.dispatchBatch.findMany();
        if (batches.length > 0) {
            const res = await (0, node_fetch_1.default)(`http://localhost:5000/api/picklist/generate/${batches[0].id}`, { method: "POST" });
            const data = await res.json();
            console.log("Picklist API status:", res.status);
            console.log("Items returned:", data.length);
        }
    }
    catch (err) {
        console.log("⚠️ API check failed");
    }
    //
    // STOCK MOVEMENT CHECK
    //
    console.log("\n📊 STOCK MOVEMENT CHECK\n");
    const movements = await prisma.stockMovement.findMany({
        include: { batch: true }
    });
    if (movements.length === 0) {
        console.log("⚠️ No stock movements recorded");
    }
    for (const m of movements) {
        console.log(`Batch:${m.batchId} | Qty:${m.quantity} | Type:${m.type}`);
    }
    //
    // DISPATCH READINESS CHECK
    //
    console.log("\n🚚 DISPATCH STATUS CHECK\n");
    const dispatchStatus = await prisma.dispatchBatch.findMany({
        include: {
            picklists: {
                include: { items: true }
            }
        }
    });
    for (const b of dispatchStatus) {
        let ready = true;
        for (const p of b.picklists) {
            for (const i of p.items) {
                if (i.pickedQty < i.requiredQty) {
                    ready = false;
                }
            }
        }
        console.log(`Batch ${b.id} → ${ready ? "READY" : "PENDING"}`);
    }
    //
    // SYSTEM SUMMARY
    //
    console.log("\n🧠 SYSTEM HEALTH SUMMARY\n");
    if (products === 0)
        console.log("❌ No products found");
    if (orders === 0)
        console.log("❌ No orders found");
    if (picklists === 0)
        console.log("⚠️ No picklists generated");
    console.log("\n✅ MASTER SYSTEM AUDIT COMPLETE\n");
}
runAudit()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
});
