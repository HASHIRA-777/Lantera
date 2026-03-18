import { prisma } from "../../core/db/prisma";

/* ===============================
   AUTO ASSIGN ORDER TO BATCH
================================ */

export const assignOrderToBatch = async (orderId: string) => {

  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (!order.dispatchSlot) {
  // fallback instead of crash
  order.dispatchSlot = "GENERAL";
  }

  let batch = await prisma.dispatchBatch.findFirst({
    where: {
      status: "PENDING",
      distributorId: order.distributorId,
      orders: {
        some: {
          dispatchSlot: order.dispatchSlot
        }
      }
    }
  });

  if (!batch) {

    batch = await prisma.dispatchBatch.create({
      data: {
        status: "PENDING",
        distributorId: order.distributorId
      }
    });

  }

  await prisma.order.update({
    where: { id: orderId },
    data: {
      batchId: batch.id,
      status: "MERGED"
    }
  });

  return {
    message: "Order assigned to batch",
    batchId: batch.id
  };

};


/* ===============================
   MERGE ORDER ITEMS
================================ */

export function mergeOrders(orders: any[]) {

  const merged: Record<string, number> = {};

  orders.forEach(order => {

    order.items.forEach((item: any) => {

      if (!merged[item.name]) {
        merged[item.name] = 0;
      }

      merged[item.name] += item.quantity;

    });

  });

  return merged;

}