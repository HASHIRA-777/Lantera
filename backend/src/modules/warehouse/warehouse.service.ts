import { prisma } from "../../core/db/prisma";

/* ===============================
   PICK SINGLE ITEM
================================ */

export const pickItem = async (picklistItemId: number, pickedQty: number) => {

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

  if (pickedQty > item.requiredQty) {
    throw new Error("Picked quantity exceeds required quantity");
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
        quantity: -deduction,
        type: "PICK",
        reference: `picklistItem:${picklistItemId}`
      }
    });

    remaining -= deduction;
  }

  if (remaining > 0) {
    throw new Error("Not enough stock in batches");
  }

  const updated = await prisma.picklistItem.update({
    where: { id: picklistItemId },
    data: {
      pickedQty: pickedQty
    }
  });

  const picklist = await prisma.picklist.findUnique({
    where: { id: item.picklistId },
    include: { items: true }
  });

  if (picklist) {

    const allPicked = picklist.items.every(
      i => i.pickedQty >= i.requiredQty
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


/* ===============================
   EXECUTE FULL PICKLIST
================================ */

export const executePicklist = async (picklistId: number) => {

  const picklist = await prisma.picklist.findUnique({
    where: { id: picklistId },
    include: {
      items: {
        include: {
          product: {
            include: {
              batches: {
                orderBy: { expiryDate: "asc" }
              }
            }
          }
        }
      }
    }
  });

  if (!picklist) {
    throw new Error("Picklist not found");
  }

  for (const item of picklist.items) {

    let remaining = item.requiredQty;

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
          quantity: -deduction,
          type: "PICK",
          reference: `picklist:${picklistId}`
        }
      });

      remaining -= deduction;
    }

    if (remaining > 0) {
      throw new Error(`Not enough stock for product ${item.product.name}`);
    }

    await prisma.picklistItem.update({
      where: { id: item.id },
      data: {
        pickedQty: item.requiredQty
      }
    });

  }

  await prisma.dispatchBatch.update({
    where: { id: picklist.batchId },
    data: { status: "READY" }
  });

  return {
    message: "Picklist executed successfully"
  };

};