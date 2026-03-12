"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function run() {
    console.log("\n📦 INVENTORY ENGINE AUDIT\n");
    const products = await prisma.product.findMany({
        include: {
            batches: {
                include: {
                    movements: true
                }
            }
        }
    });
    for (const p of products) {
        console.log(`Product: ${p.name}`);
        for (const b of p.batches) {
            const movementSum = b.movements.reduce((sum, m) => sum + m.quantity, 0);
            console.log(`Batch ${b.batchNo} | Qty:${b.quantity} | Movements:${movementSum}`);
        }
        console.log("");
    }
}
run()
    .then(() => prisma.$disconnect());
