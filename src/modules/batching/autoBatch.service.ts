import { prisma } from "../../core/db/prisma";

const MAX_ORDERS_PER_BATCH = 5; // you can tune this

export const smartBatchOrder = async (orderId: string) => {

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      retailer: true
    }
  });

  if (!order) throw new Error("Order not found");

  if (order.batchId) {
    return { message: "Already batched", batchId: order.batchId };
  }

  const zone = order.retailer?.zone || "default";

  /* ===============================
     FIND MATCHING BATCH
  =============================== */

  const candidateBatches = await prisma.dispatchBatch.findMany({
    where: {
      distributorId: order.distributorId,
      status: "PENDING"
    },
    include: {
      orders: {
        include: {
          retailer: true
        }
      }
    }
  });

  let selectedBatch: any = null;

  for (const batch of candidateBatches) {

    /* ------------------
       CAPACITY CHECK
    ------------------ */

    if (batch.orders.length >= MAX_ORDERS_PER_BATCH) continue;

    /* ------------------
       ZONE CHECK
    ------------------ */

    const sameZone = batch.orders.every(o =>
      (o.retailer?.zone || "default") === zone
    );

    if (!sameZone) continue;

    /* ------------------
       SLOT CHECK
    ------------------ */

    const sameSlot = batch.orders.every(o =>
      o.dispatchSlot === order.dispatchSlot
    );

    if (!sameSlot) continue;

    selectedBatch = batch;
    break;
  }

  /* ===============================
     ASSIGN TO EXISTING
  =============================== */

  if (selectedBatch) {

    await prisma.order.update({
      where: { id: order.id },
      data: {
        batchId: selectedBatch.id
      }
    });

    return {
      message: "Added to optimized batch",
      batchId: selectedBatch.id
    };
  }

  /* ===============================
     CREATE NEW BATCH
  =============================== */

  const newBatch = await prisma.dispatchBatch.create({
    data: {
      distributorId: order.distributorId,
      status: "PENDING",
      orders: {
        connect: [{ id: order.id }]
      }
    }
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      batchId: newBatch.id
    }
  });

  return {
    message: "New optimized batch created",
    batchId: newBatch.id
  };
};