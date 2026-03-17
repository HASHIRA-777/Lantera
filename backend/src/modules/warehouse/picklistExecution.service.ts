import { prisma } from "../../core/db/prisma";
import { autoGenerateInvoiceIfReady } from "../finance/invoice.service";

export const executePicklist = async (picklistId: number) => {

  let batchId: string | null = null;

  /* ===============================
     MAIN TRANSACTION
  =============================== */

  const result = await prisma.$transaction(async (tx) => {

    const items = await tx.picklistItem.findMany({
      where: { picklistId },
      include: {
        product: {
          include: {
            batches: {
              orderBy: { expiryDate: "asc" }
            }
          }
        },
        picklist: true
      }
    });

    if (!items || items.length === 0) {
      throw new Error("Picklist contains no items");
    }

    batchId = items[0]?.picklist?.batchId || null;

    for (const item of items) {

      let remaining = item.requiredQty;

      for (const batch of item.product.batches) {

        if (remaining <= 0) break;

        const available = batch.quantity;

        if (available <= 0) continue;

        const pickQty = Math.min(available, remaining);

        await tx.productBatch.update({
          where: { id: batch.id },
          data: {
            quantity: {
              decrement: pickQty
            }
          }
        });

        await tx.stockMovement.create({
          data: {
            batchId: batch.id,
            distributorId: batch.distributorId,
            quantity: -pickQty,
            type: "PICK",
            reference: `PICKLIST:${picklistId}`
          }
        });

        remaining -= pickQty;
      }

      const pickedQty = item.requiredQty - remaining;

      await tx.picklistItem.update({
        where: { id: item.id },
        data: {
          pickedQty
        }
      });

      if (remaining > 0) {
        throw new Error(
          `Insufficient stock for product ${item.product.name}`
        );
      }

    }

    /* ===============================
       MARK BATCH PICKED
    =============================== */

    if (batchId) {
      await tx.dispatchBatch.update({
        where: { id: batchId },
        data: {
          status: "PICKED"
        }
      });
    }

    return {
      success: true,
      message: "Picklist executed successfully",
      picklistId,
      batchId
    };

  });

  /* ===============================
     POST-TRANSACTION ACTION
  =============================== */

  if (batchId) {
    await autoGenerateInvoiceIfReady(batchId);
  }

  return result;

};