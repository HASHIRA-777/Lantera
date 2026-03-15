import { prisma } from "../src/core/db/prisma";

async function run() {

  console.log("\n🔍 Data Integrity Checks\n");

  /* ---------------------------
     ORDER WITHOUT ITEMS
  --------------------------- */

  const orders = await prisma.order.findMany({
    include: { items: true }
  });

  const brokenOrders = orders.filter(o => o.items.length === 0);

  if (brokenOrders.length > 0) {
    console.log("❌ Orders without items:", brokenOrders.length);
  } else {
    console.log("✅ Order integrity OK");
  }

  /* ---------------------------
     NEGATIVE STOCK
  --------------------------- */

  const batches = await prisma.productBatch.findMany();

  const negative = batches.filter(b => b.quantity < 0);

  if (negative.length > 0) {
    console.log("❌ Negative stock detected:", negative.length);
  } else {
    console.log("✅ Stock integrity OK");
  }

  /* ---------------------------
     RETAILERS WITHOUT TENANT
  --------------------------- */

  const retailers = await prisma.retailer.findMany({
    include: { distributor: true }
  });

  const orphanRetailers = retailers.filter(r => !r.distributor);

  if (orphanRetailers.length > 0) {
    console.log("❌ Retailers without distributor:", orphanRetailers.length);
  } else {
    console.log("✅ Tenant relations OK");
  }

  /* ---------------------------
     LEDGER CHECK
  --------------------------- */

  const ledger = await prisma.ledgerEntry.count();

  console.log("Ledger entries:", ledger);

  console.log("\n✅ Integrity checks complete\n");

}

run();