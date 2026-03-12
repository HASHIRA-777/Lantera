import { prisma } from "../../core/db/prisma";

export const executePicklist = async (picklistId: number) => {

  return prisma.$transaction(async (tx) => {

    const items = await tx.picklistItem.findMany({
      where: { picklistId },
      include: {
        product: {
          include: {
            batches: {
              orderBy: { expiryDate: "asc" }
            }
          }
        }
      }
    });

    if (items.length === 0) {
      throw new Error("Picklist contains no items");
    }

    for (const item of items) {

      let remaining = item.requiredQty;

      for (const batch of item.product.batches) {

        if (remaining <= 0) break;

        const pickQty = Math.min(batch.quantity, remaining);

        if (pickQty <= 0) continue;

        await tx.productBatch.update({
          where: { id: batch.id },
          data: {
            quantity: batch.quantity - pickQty
          }
        });

        await tx.stockMovement.create({
          data: {
            batchId: batch.id,
            quantity: -pickQty,
            type: "PICK",
            reference: `picklist:${picklistId}`
          }
        });

        remaining -= pickQty;
      }

      const pickedAmount = item.requiredQty - remaining;

      await tx.picklistItem.update({
        where: { id: item.id },
        data: {
          pickedQty: pickedAmount
        }
      });

      if (remaining > 0) {
        throw new Error(
          `Insufficient stock for product ${item.product.name}`
        );
      }

    }

    // ---------------------------
    // Check if picklist complete
    // ---------------------------

    const incompleteItems = await tx.picklistItem.count({
      where: {
        picklistId,
        pickedQty: {
          lt: tx.picklistItem.fields.requiredQty
        }
      }
    });

    if (incompleteItems === 0) {

      const picklist = await tx.picklist.findUnique({
        where: { id: picklistId }
      });

      if (picklist) {
        await tx.dispatchBatch.update({
          where: { id: picklist.batchId },
          data: {
            status: "READY_FOR_PACKING"
          }
        });
      }

    }

    return {
      success: true,
      message: "Picklist executed successfully"
    };

  });

};