"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function run() {
    console.log("\n🧠 INVENTORY INTEGRITY CHECK\n");
    const batches = await prisma.productBatch.findMany({
        include: {
            movements: true,
            product: true
        }
    });
    for (const batch of batches) {
        const movementSum = batch.movements.reduce((sum, m) => sum + m.quantity, 0);
        const calculatedStock = batch.quantity + movementSum;
        if (calculatedStock < 0) {
            console.log(`❌ Negative inventory detected: ${batch.product.name} | Batch ${batch.batchNo}`);
        }
        else {
            console.log(`✅ ${batch.product.name} | Batch ${batch.batchNo} | Stock OK`);
        }
    }
    console.log("\nInventory verification complete\n");
}
run()
    .then(() => prisma.$disconnect())
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
});
