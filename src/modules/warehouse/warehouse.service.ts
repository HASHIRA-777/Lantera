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

    // ✅ deduct stock
    await tx.productBatch.update({
      where: { id: batch.id },
      data: {
        quantity: batch.quantity - pickedQty
      }
    });

    // ✅ stock movement
    await tx.stockMovement.create({
      data: {
        batchId: batch.id,
        distributorId,
        quantity: -pickedQty,
        type: "PICK",
        reference: `picklist:${item.picklistId}`
      }
    });

    // ✅ update picklist item
    return tx.picklistItem.update({
      where: { id: picklistItemId },
      data: {
        pickedQty
      }
    });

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

      // ✅ get exact allocated batch
      const batch = await tx.productBatch.findFirst({
        where: {
          id: item.batchId,
          distributorId
        }
      });

      if (!batch) {
        throw new Error("Batch not found");
      }

      if (batch.quantity < item.requiredQty) {
        throw new Error(
          `Insufficient stock for product ${item.productId}`
        );
      }

      // ✅ deduct stock
      await tx.productBatch.update({
        where: { id: batch.id },
        data: {
          quantity: batch.quantity - item.requiredQty
        }
      });

      // ✅ stock movement
      await tx.stockMovement.create({
        data: {
          batchId: batch.id,
          distributorId,
          quantity: -item.requiredQty,
          type: "PICK",
          reference: `picklist:${picklistId}`
        }
      });

      // ✅ mark picked
      await tx.picklistItem.update({
        where: { id: item.id },
        data: {
          pickedQty: item.requiredQty
        }
      });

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
      message: "Picklist executed successfully"
    };

  });

};