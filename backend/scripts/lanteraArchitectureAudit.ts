import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function runAudit() {

  console.log("\n🔎 LANTERA SYSTEM AUDIT\n");

  // Check Picklist table
  const picklistColumns = await prisma.$queryRawUnsafe<any[]>(`
    PRAGMA table_info('Picklist');
  `);

  const hasStatus = picklistColumns.some(c => c.name === "status");

  console.log("Picklist status field:", hasStatus ? "✅ present" : "❌ missing");

  // Check ProductBatch reservation
  const batchColumns = await prisma.$queryRawUnsafe<any[]>(`
    PRAGMA table_info('ProductBatch');
  `);

  const hasReserved = batchColumns.some(c => c.name === "reservedQty");

  console.log("Batch reservedQty field:", hasReserved ? "✅ present" : "❌ missing");

  // Check warehouse location fields
  const locationFields = ["zone", "rack", "shelf"];
  const hasLocation = locationFields.every(field =>
    batchColumns.some(c => c.name === field)
  );

  console.log("Warehouse location fields:", hasLocation ? "✅ present" : "❌ incomplete");

  // Check StockMovement table
  const stockColumns = await prisma.$queryRawUnsafe<any[]>(`
    PRAGMA table_info('StockMovement');
  `);

  const hasType = stockColumns.some(c => c.name === "type");

  console.log("Stock movement logging:", hasType ? "✅ enabled" : "❌ missing");

  // Check distributorId presence in core tables
  const tables = [
    "Order",
    "Retailer",
    "Product",
    "Picklist",
    "DispatchBatch"
  ];

  for (const table of tables) {

    const cols = await prisma.$queryRawUnsafe<any[]>(`
      PRAGMA table_info('${table}');
    `);

    const hasTenant = cols.some(c => c.name === "distributorId");

    console.log(`${table} tenant isolation:`, hasTenant ? "✅" : "❌");
  }

  console.log("\nAudit complete.\n");
}

runAudit()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());