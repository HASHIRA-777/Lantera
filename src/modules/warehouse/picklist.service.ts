import { prisma } from "../../core/db/prisma";

export const buildPicklist = async (batchId: string) => {

  /* ===============================
     VALIDATE BATCH
  =============================== */

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId },
    select: { distributorId: true }
  });

  if (!batch) {
    throw new Error("Batch not found");
  }

  /* ===============================
     PREVENT DUPLICATE PICKLIST
  =============================== */

  const existing = await prisma.picklist.findFirst({
    where: { batchId }
  });

  if (existing) {
    return prisma.picklistItem.findMany({
      where: { picklistId: existing.id },
      include: { product: true }
    });
  }

  /* ===============================
     GROUP ORDER ITEMS
  =============================== */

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

  if (!groupedItems || groupedItems.length === 0) {
    throw new Error("No order items found for this batch");
  }

  /* ===============================
     CREATE PICKLIST
  =============================== */

  const picklist = await prisma.picklist.create({
    data: {
      batchId,
      distributorId: batch.distributorId
    }
  });

  const createdItems: any[] = [];

  /* ===============================
     ALLOCATE STOCK (FEFO)
  =============================== */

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

    if (!batches || batches.length === 0) {
      throw new Error(`No stock available for product ${item.productId}`);
    }

    for (const batchItem of batches) {

      if (remainingQty <= 0) break;

      const available = batchItem.quantity;

      if (available <= 0) continue;

      const allocate = Math.min(available, remainingQty);

      const pickItem = await prisma.picklistItem.create({
        data: {
          picklistId: picklist.id,
          productId: item.productId,
          batchId: batchItem.id,
          requiredQty: allocate,
          pickedQty: 0
        }
      });

      createdItems.push(pickItem);

      remainingQty -= allocate;
    }

    /* ===============================
       VALIDATION
    =============================== */

    if (remainingQty > 0) {
      throw new Error(
        `Insufficient stock for product ${item.productId}`
      );
    }

  }

  /* ===============================
     UPDATE BATCH STATUS
  =============================== */

  await prisma.dispatchBatch.update({
    where: { id: batchId },
    data: {
      status: "PICKLIST_GENERATED"
    }
  });

  /* ===============================
     FETCH FINAL ITEMS WITH LOCATION
  =============================== */

  const finalItems = await prisma.picklistItem.findMany({
    where: { picklistId: picklist.id },
    include: {
      product: true,
      batch: true // ✅ NEW (for optimization)
    }
  });

  /* ===============================
     PICK OPTIMIZATION (SORT)
  =============================== */

  finalItems.sort((a: any, b: any) => {

    return (
      (a.batch?.bin || "").localeCompare(b.batch?.bin || "") ||
      (a.batch?.rack || "").localeCompare(b.batch?.rack || "") ||
      (a.batch?.shelf || "").localeCompare(b.batch?.shelf || "")
    );

  });

  return finalItems;
};