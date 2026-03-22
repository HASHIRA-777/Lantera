import { prisma } from "../../core/db/prisma";


/* ===============================
   SMART AUTO BATCHING ENGINE
================================ */

const MAX_ORDERS_PER_BATCH = 20;

export const assignOrderToBatch = async (orderId: string) => {

  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (!order.dispatchSlot) {
    throw new Error("Order has no dispatch slot");
  }

  /* ===============================
     FIND EXISTING MATCHING BATCHES
  =============================== */

  const existingBatches = await prisma.dispatchBatch.findMany({
    where: {
      status: "PENDING",
      distributorId: order.distributorId
    },
    include: {
      orders: {
        select: {
          dispatchSlot: true
        }
      }
    }
  });

  let selectedBatch: any = null;

  /* ===============================
     SMART SELECTION (NEW 🔥)
  =============================== */

  const eligibleBatches = existingBatches
    .map(batch => {

      // ✅ STRICT slot isolation
      const sameSlot = batch.orders.every(
        (o: any) => o.dispatchSlot === order.dispatchSlot
      );

      return {
        batch,
        sameSlot,
        load: batch.orders.length
      };

    })
    .filter(b => b.sameSlot && b.load < MAX_ORDERS_PER_BATCH)
    .sort((a, b) => a.load - b.load); // ✅ least loaded first

  if (eligibleBatches.length > 0) {
    selectedBatch = eligibleBatches[0].batch;
  }

  /* ===============================
     CREATE NEW BATCH IF NEEDED
  =============================== */

  if (!selectedBatch) {

    selectedBatch = await prisma.dispatchBatch.create({
      data: {
        status: "PENDING",
        distributorId: order.distributorId
      }
    });

    console.log("🆕 New batch created:", selectedBatch.id);

  } else {

    console.log("📦 Assigned to existing batch:", {
      batchId: selectedBatch.id,
      currentLoad: selectedBatch.orders.length
    });

  }

  /* ===============================
     ASSIGN ORDER (SAFE MULTI-TENANT)
  =============================== */

  const updateResult = await prisma.order.updateMany({
    where: {
      id: orderId,
      distributorId: order.distributorId
    },
    data: {
      batchId: selectedBatch.id,
      status: "MERGED"
    }
  });

  if (updateResult.count === 0) {
    throw new Error("Failed to assign order to batch");
  }

  return {
    message: "Order assigned via smart batching",
    batchId: selectedBatch.id
  };

  console.log("🚀 assignOrderToBatch called:", orderId);
};



/* ===============================
   MERGE ORDER ITEMS (UTILITY)
================================ */

export function mergeOrders(orders: any[]) {

  const merged: Record<string, number> = {};

  for (const order of orders) {
    for (const item of order.items) {

      if (!merged[item.name]) {
        merged[item.name] = 0;
      }

      merged[item.name] += item.quantity;

    }
  }

  return merged;

}