import { prisma } from "../src/core/db/prisma";

async function checkDatabase() {
  try {
    await prisma.$connect();
    console.log("✅ Database connection OK");
  } catch {
    console.log("❌ Database connection failed");
  }
}

async function checkTables() {
  console.log("\nChecking core tables\n");

  const tables = [
    "distributor",
    "retailer",
    "product",
    "order",
    "orderItem",
    "dispatchBatch",
    "picklist",
    "ledgerEntry"
  ];

  for (const table of tables) {
    try {
      const count = await (prisma as any)[table].count();
      console.log(`✅ ${table} (${count} rows)`);
    } catch {
      console.log(`❌ ${table} check failed`);
    }
  }
}

async function run() {
  console.log("\n🧠 Lantera System Diagnosis\n");

  await checkDatabase();
  await checkTables();

  console.log("\n✅ Diagnosis complete\n");

  process.exit(0);
}

run();