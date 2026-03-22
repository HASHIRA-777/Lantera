import { prisma } from "../../core/db/prisma";

export const buildPicklist = async (batchId: string) => {

  // ✅ Step 1: Get batch + distributor
  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId },
    select: { distributorId: true }
  });

  if (!batch) {
    throw new Error("Batch not found");
  }

  const distributorId = batch.distributorId;

  // ✅ Step 2: Check existing picklist (tenant-safe)
  const existing = await prisma.picklist.findFirst({
    where: {
      batchId,
      distributorId
    }
  });

  if (existing) {
    return prisma.picklistItem.findMany({
      where: {
        picklistId: existing.id,
        distributorId
      },
      include: { product: true }
    });
  }

  // ✅ Step 3: Group order items (tenant-safe)
  const groupedItems = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: {
      distributorId,
      order: {
        batchId,
        distributorId
      }
    },
    _sum: {
      quantity: true
    }
  });

  if (groupedItems.length === 0) {
    throw new Error("No order items found for this batch");
  }

  // ✅ Step 4: Create picklist
  const picklist = await prisma.picklist.create({
    data: {
      batchId,
      distributorId
    }
  });

  const createdItems: any[] = [];

  // ✅ Step 5: FEFO allocation (tenant-safe)
  for (const item of groupedItems) {

    let remainingQty = item._sum.quantity || 0;

    const batches = await prisma.productBatch.findMany({
      where: {
        productId: item.productId,
        distributorId,
        quantity: { gt: 0 }
      },
      orderBy: {
        expiryDate: "asc"
      }
    });

    for (const batchItem of batches) {

      if (remainingQty <= 0) break;

      const available = batchItem.quantity;
      const allocate = Math.min(available, remainingQty);

      const pickItem = await prisma.picklistItem.create({
        data: {
          picklistId: picklist.id,
          productId: item.productId,
          batchId: batchItem.id,
          requiredQty: allocate,
          pickedQty: 0,
          distributorId
        }
      });

      createdItems.push(pickItem);

      remainingQty -= allocate;
    }

    if (remainingQty > 0) {
      throw new Error(`Insufficient stock for product ${item.productId}`);
    }

  }

  // ✅ Step 6: Return items (tenant-safe)
  return prisma.picklistItem.findMany({
    where: {
      picklistId: picklist.id,
      distributorId
    },
    include: {
      product: true
    }
  });

};