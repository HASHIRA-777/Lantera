import { prisma } from "../../core/db/prisma";

export const buildPicklist = async (batchId: string) => {

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId },
    select: { distributorId: true }
  });

  if (!batch) {
    throw new Error("Batch not found");
  }

  const existing = await prisma.picklist.findFirst({
    where: { batchId }
  });

  if (existing) {
    return prisma.picklistItem.findMany({
      where: { picklistId: existing.id },
      include: { product: true }
    });
  }

  const groupedItems = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: {
      order: {
        batchId
      }
    },
    _sum: {
      quantity: true
    }
  });

  if (groupedItems.length === 0) {
    throw new Error("No order items found for this batch");
  }

  const picklist = await prisma.picklist.create({
    data: {
      batchId,
      distributorId: batch.distributorId
    }
  });

  const createdItems: any[] = [];

  for (const item of groupedItems) {

    let remainingQty = item._sum.quantity || 0;

    const batches = await prisma.productBatch.findMany({
      where: {
        productId: item.productId,
        quantity: { gt: 0 }
      },
      orderBy: {
        expiryDate: "asc"
      }
    });

    for (const batch of batches) {

      if (remainingQty <= 0) break;

      const available = batch.quantity;
      const allocate = Math.min(available, remainingQty);

      const pickItem = await prisma.picklistItem.create({
        data: {
          picklistId: picklist.id,
          productId: item.productId,
          batchId: batch.id,
          requiredQty: allocate,
          pickedQty: 0
        }
      });

      createdItems.push(pickItem);

      remainingQty -= allocate;
    }

    if (remainingQty > 0) {
      throw new Error(`Insufficient stock for product ${item.productId}`);
    }

  }

  return prisma.picklistItem.findMany({
    where: { picklistId: picklist.id },
    include: {
      product: true
    }
  });

};