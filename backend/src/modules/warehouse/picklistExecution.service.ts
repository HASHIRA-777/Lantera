import { prisma } from "../../core/db/prisma";

export const executePicklist = async (picklistId: number) => {

  return prisma.$transaction(async (tx: any) => {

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
            distributorId: batch.distributorId,
            quantity: -pickQty,
            type: "PICK",
            reference: `picklist:${picklistId}`
          }
        });

        remaining -= pickQty;

      }

      await tx.picklistItem.update({
        where: { id: item.id },
        data: {
          pickedQty: item.requiredQty - remaining
        }
      });

      if (remaining > 0) {
        throw new Error(
          `Insufficient stock for product ${item.product.name}`
        );
      }

    }

    return {
      success: true,
      message: "Picklist executed successfully"
    };

  });

};