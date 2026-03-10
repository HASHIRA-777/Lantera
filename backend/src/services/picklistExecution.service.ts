import { prisma } from "../db/prisma";

export const executePicklist = async (picklistId: number) => {

  const items = await prisma.picklistItem.findMany({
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

  for (const item of items) {

    let remaining = item.requiredQty;

    for (const batch of item.product.batches) {

      if (remaining <= 0) break;

      const pickQty = Math.min(batch.quantity, remaining);

      await prisma.productBatch.update({
        where: { id: batch.id },
        data: { quantity: batch.quantity - pickQty }
      });

      await prisma.stockMovement.create({
        data: {
          batchId: batch.id,
          quantity: -pickQty,
          type: "PICK",
          reference: `picklist:${picklistId}`
        }
      });

      remaining -= pickQty;
    }

    await prisma.picklistItem.update({
      where: { id: item.id },
      data: { pickedQty: item.requiredQty }
    });

  }

};