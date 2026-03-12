"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const node_fetch_1 = __importDefault(require("node-fetch"));
const prisma = new client_1.PrismaClient();
async function checkDatabase() {
    console.log("\n📦 DATABASE CHECK");
    const products = await prisma.product.count();
    const batches = await prisma.productBatch.count();
    const retailers = await prisma.retailer.count();
    const orders = await prisma.order.count();
    const orderItems = await prisma.orderItem.count();
    const dispatchBatches = await prisma.dispatchBatch.count();
    const picklists = await prisma.picklist.count();
    console.log("Products:", products);
    console.log("Product Batches:", batches);
    console.log("Retailers:", retailers);
    console.log("Orders:", orders);
    console.log("Order Items:", orderItems);
    console.log("Dispatch Batches:", dispatchBatches);
    console.log("Picklists:", picklists);
    if (products === 0)
        console.warn("⚠ No products in database");
    if (orders === 0)
        console.warn("⚠ No orders found");
}
async function checkInventoryIntegrity() {
    console.log("\n📦 INVENTORY RELATION CHECK");
    const products = await prisma.product.findMany({
        include: { batches: true }
    });
    products.forEach(p => {
        console.log(`Product: ${p.name} | Batches: ${p.batches.length}`);
    });
}
async function checkBatchRelations() {
    console.log("\n🚚 DISPATCH BATCH CHECK");
    const batches = await prisma.dispatchBatch.findMany({
        include: {
            orders: {
                include: {
                    items: true
                }
            }
        }
    });
    batches.forEach(batch => {
        console.log(`Batch ${batch.id}`);
        console.log(`Orders in batch: ${batch.orders.length}`);
        let totalItems = 0;
        batch.orders.forEach(order => {
            totalItems += order.items.length;
        });
        console.log(`Total order items: ${totalItems}`);
    });
}
async function checkPicklistAPI() {
    console.log("\n📋 PICKLIST API CHECK");
    const batch = await prisma.dispatchBatch.findFirst();
    if (!batch) {
        console.warn("⚠ No dispatch batch found");
        return;
    }
    try {
        const res = await (0, node_fetch_1.default)(`http://localhost:5000/api/picklist/generate/${batch.id}`, { method: "POST" });
        const data = await res.json();
        console.log("API Status:", res.status);
        if (Array.isArray(data)) {
            console.log("Picklist Items Returned:", data.length);
        }
        else {
            console.warn("Unexpected response:", data);
        }
    }
    catch (err) {
        console.error("❌ API call failed:", err);
    }
}
async function checkPicklistDatabase() {
    console.log("\n📋 PICKLIST TABLE CHECK");
    const picklists = await prisma.picklist.findMany({
        include: {
            items: true
        }
    });
    picklists.forEach(p => {
        console.log(`Picklist ${p.id} | Items: ${p.items.length}`);
    });
}
async function runAudit() {
    console.log("\n==============================");
    console.log(" LANTERA MASTER SYSTEM CHECK ");
    console.log("==============================");
    await checkDatabase();
    await checkInventoryIntegrity();
    await checkBatchRelations();
    await checkPicklistAPI();
    await checkPicklistDatabase();
    console.log("\n✅ SYSTEM AUDIT COMPLETE\n");
}
runAudit()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
