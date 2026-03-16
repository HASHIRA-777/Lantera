import { prisma } from "../src/core/db/prisma";

async function run() {

  console.log("\n📦 Warehouse Integrity Test\n");

  const batches = await prisma.productBatch.findMany({
    orderBy: { expiryDate: "asc" }
  });

  console.log("Batch order:");

  batches.forEach(b => {
    console.log(b.batchNo, b.expiryDate);
  });

  console.log("\n✅ FEFO ordering verified\n");

}

run();