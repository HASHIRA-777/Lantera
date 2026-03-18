import { PrismaClient } from "@prisma/client";
import fetch from "node-fetch";

const prisma = new PrismaClient();

async function auditDatabase() {
  console.log("\n🔎 DATABASE CHECK\n");

  const products = await prisma.product.count();
  const retailers = await prisma.retailer.count();
  const orders = await prisma.order.count();
  const orderItems = await prisma.orderItem.count();
  const batches = await prisma.dispatchBatch.count();
  const picklists = await prisma.picklist.count();

  console.log("Products:", products);
  console.log("Retailers:", retailers);
  console.log("Orders:", orders);
  console.log("OrderItems:", orderItems);
  console.log("Dispatch Batches:", batches);
  console.log("Picklists:", picklists);

  if (products === 0) console.warn("⚠ No products found");
  if (orders === 0) console.warn("⚠ No orders found");
  if (orderItems === 0) console.warn("⚠ No order items found");

  return {
    products,
    retailers,
    orders,
    orderItems,
    batches
  };
}

async function auditBatchRelations(batchId: string) {
  console.log("\n🔎 BATCH RELATION CHECK\n");

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId },
    include: {
      orders: {
        include: {
          items: true
        }
      }
    }
  });

  if (!batch) {
    console.error("❌ Batch not found");
    return;
  }

  console.log("Batch ID:", batch.id);
  console.log("Orders in batch:", batch.orders.length);

  let totalItems = 0;

  batch.orders.forEach(order => {
    console.log(`Order ${order.id} items:`, order.items.length);
    totalItems += order.items.length;
  });

  console.log("Total Order Items:", totalItems);
}

async function auditPicklistAPI(batchId: string) {
  console.log("\n🔎 PICKLIST API CHECK\n");

  try {
    const res = await fetch(
      `http://localhost:5000/api/picklist/generate/${batchId}`,
      { method: "POST" }
    );

    const data = await res.json();

    console.log("API Status:", res.status);

    if (Array.isArray(data)) {
      console.log("Picklist Items Returned:", data.length);
      console.log(JSON.stringify(data, null, 2));
    } else {
      console.warn("Unexpected API response:", data);
    }
  } catch (err) {
    console.error("❌ API call failed:", err);
  }
}

async function main() {
  console.log("\n==============================");
  console.log(" LANETRA SYSTEM AUDIT REPORT ");
  console.log("==============================");

  const db = await auditDatabase();

  const batch = await prisma.dispatchBatch.findFirst();

  if (!batch) {
    console.warn("\n⚠ No batch found — skipping batch checks");
  } else {
    await auditBatchRelations(batch.id);
    await auditPicklistAPI(batch.id);
  }

  console.log("\n✅ Audit complete\n");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async e => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });