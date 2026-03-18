import { prisma } from "../../core/db/prisma";


/* ===============================
   PACK BATCH
================================ */

export const packBatch = async (batchId: string) => {

  const picklist = await prisma.picklist.findFirst({
    where: { batchId },
    include: { items: true }
  });

  if (!picklist) {
    throw new Error("Picklist not found");
  }

  for (const item of picklist.items) {
    if (item.pickedQty < item.requiredQty) {
      throw new Error("Cannot pack batch. Items still pending pick.");
    }
  }

  await prisma.dispatchBatch.update({
    where: { id: batchId },
    data: {
      status: "READY_FOR_DISPATCH"
    }
  });

  return {
    message: "Batch packed and ready for dispatch"
  };

};


/* ===============================
   VERIFY PICKLIST & DISPATCH
================================ */

export const completeDispatch = async (batchId: string) => {

  const picklist = await prisma.picklist.findFirst({
    where: { batchId },
    include: { items: true }
  });

  if (!picklist) {
    throw new Error("Picklist not found");
  }

  for (const item of picklist.items) {

    if (item.pickedQty < item.requiredQty) {
      throw new Error("Not all items are picked");
    }

  }

  await prisma.order.updateMany({
    where: { batchId },
    data: {
      status: "DISPATCHED"
    }
  });

  await prisma.dispatchBatch.update({
    where: { id: batchId },
    data: {
      status: "DISPATCHED"
    }
  });

  return {
    message: "Batch dispatched successfully"
  };

};


/* ===============================
   MANUAL DISPATCH
================================ */

export const dispatchBatch = async (batchId: string) => {

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId }
  });

  if (!batch) {
    throw new Error("Batch not found");
  }

  if (batch.status !== "READY_FOR_DISPATCH") {
    throw new Error("Batch is not ready for dispatch");
  }

  await prisma.dispatchBatch.update({
    where: { id: batchId },
    data: { status: "DISPATCHED" }
  });

  await prisma.order.updateMany({
    where: { batchId },
    data: { status: "DISPATCHED" }
  });

  return {
    message: "Batch dispatched successfully"
  };

};


/* ===============================
   DELIVERY COMPLETION
================================ */

export const completeDelivery = async (batchId: string) => {

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId }
  });

  if (!batch) {
    throw new Error("Batch not found");
  }

  if (batch.status !== "DISPATCHED") {
    throw new Error("Batch must be dispatched first");
  }

  await prisma.dispatchBatch.update({
    where: { id: batchId },
    data: { status: "DELIVERED" }
  });

  return {
    message: "Batch delivered successfully"
  };

};