import { prisma } from "../../core/db/prisma";

export const pickItem = async (
  picklistItemId: number,
  pickedQty: number
) => {

  const item = await prisma.picklistItem.findUnique({
    where: { id: picklistItemId },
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

  if (!item) {
    throw new Error("Picklist item not found");
  }

  let remaining = pickedQty;

  for (const batch of item.product.batches) {

    if (remaining <= 0) break;

    const deduction = Math.min(batch.quantity, remaining);

    await prisma.productBatch.update({
      where: { id: batch.id },
      data: {
        quantity: batch.quantity - deduction
      }
    });

    await prisma.stockMovement.create({
      data: {
        batchId: batch.id,
        distributorId: batch.distributorId,
        quantity: -deduction,
        type: "PICK",
        reference: `picklistItem:${picklistItemId}`
      }
    });

    remaining -= deduction;

  }

  const updated = await prisma.picklistItem.update({
    where: { id: picklistItemId },
    data: {
      pickedQty
    }
  });

  const picklist = await prisma.picklist.findUnique({
    where: { id: item.picklistId },
    include: { items: true }
  });

  if (picklist) {

    const allPicked = picklist.items.every(
      (i: any) => i.pickedQty >= i.requiredQty
    );

    if (allPicked) {

      await prisma.dispatchBatch.update({
        where: { id: picklist.batchId },
        data: { status: "READY" }
      });

    }

  }

  return updated;

};