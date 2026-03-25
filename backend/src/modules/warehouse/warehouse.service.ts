import { prisma } from "../../core/db/prisma";

/* ===============================
   PICK SINGLE ITEM (STRICT)
================================ */

export const pickItem = async (
  picklistItemId: number,
  pickedQty: number
) => {

  return prisma.$transaction(async (tx) => {

    const item = await tx.picklistItem.findUnique({
      where: { id: picklistItemId },
    });

    if (!item) {
      throw new Error("Picklist item not found");
    }

    const distributorId = item.distributorId;

    if (pickedQty > item.requiredQty) {
      throw new Error("Picked quantity exceeds required quantity");
    }

    // ✅ ONLY use allocated batch
    const batch = await tx.productBatch.findFirst({
      where: {
        id: item.batchId,
        distributorId
      }
    });

    if (!batch) {
      throw new Error("Batch not found");
    }

    if (batch.quantity < pickedQty) {
      throw new Error("Insufficient stock in allocated batch");
    }

    // ✅ ensure fully picked
if (item.pickedQty < item.requiredQty) {
  throw new Error(
    `Picklist not fully picked for product ${item.productId}`
  );
}

// 🚫 DO NOT deduct stock here
// 🚫 DO NOT create stock movement here
// 🚫 DO NOT overwrite pickedQty

  });

};


/* ===============================
   EXECUTE FULL PICKLIST (STRICT)
================================ */

export const executePicklist = async (picklistId: number) => {

  return prisma.$transaction(async (tx) => {

    const picklist = await tx.picklist.findUnique({
      where: { id: picklistId },
      include: {
        items: true
      }
    });

    if (!picklist) {
      throw new Error("Picklist not found");
    }

    const distributorId = picklist.distributorId;

    for (const item of picklist.items) {

      const batch = await tx.productBatch.findFirst({
        where: {
          id: item.batchId,
          distributorId
        }
      });

      if (!batch) {
        throw new Error("Batch not found");
      }

      // ✅ ensure fully picked
      if (item.pickedQty < item.requiredQty) {
        throw new Error(
          `Picklist not fully picked for product ${item.productId}`
        );
      }

      // 🚫 NO stock deduction here
      // 🚫 NO stock movement here
    }

    // ✅ update batch status
    await tx.dispatchBatch.update({
      where: {
        id: picklist.batchId,
        distributorId
      },
      data: {
        status: "READY_FOR_DISPATCH"
      }
    });

    return {
      message: "Picklist execution verified (stock already deducted during picking)"
    };

  });

};