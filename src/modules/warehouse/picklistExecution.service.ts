import { prisma } from "../../core/db/prisma";
import { autoGenerateInvoiceIfReady } from "../finance/invoice.service";

export const executePicklist = async (picklistId: number) => {

  return prisma.$transaction(async (tx) => {

    /* ===============================
       FETCH PICKLIST
    =============================== */

    const picklist = await tx.picklist.findUnique({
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

    /* ===============================
       IDEMPOTENCY CHECK
    =============================== */

    if (picklist.status === "COMPLETED") {
      return {
        success: true,
        message: "Picklist already executed (idempotent safe)",
        picklistId
      };
    }

    /* ===============================
       LOCK CHECK
    =============================== */

    if (picklist.locked) {
      throw new Error("Picklist is currently locked by another process");
    }

    /* ===============================
       LOCK IT
    =============================== */

    await tx.picklist.update({
      where: { id: picklistId },
      data: { locked: true }
    });

    /* ===============================
       VALIDATION
    =============================== */

    if (!picklist.items || picklist.items.length === 0) {
      throw new Error("Picklist contains no items");
    }

    /* ===============================
       EXECUTE PICKING
    =============================== */

    for (const item of picklist.items) {

      let remaining = item.requiredQty;

      for (const batch of item.product.batches) {

        if (remaining <= 0) break;

        const available = batch.quantity;
        if (available <= 0) continue;

        const pickQty = Math.min(available, remaining);

        /* STOCK UPDATE */
        await tx.productBatch.update({
          where: { id: batch.id },
          data: {
            quantity: {
              decrement: pickQty
            }
          }
        });

        /* STOCK MOVEMENT */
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
        data: { pickedQty }
      });

      if (remaining > 0) {
        throw new Error(
          `Insufficient stock for product ${item.product.name}`
        );
      }
    }

    /* ===============================
       MARK COMPLETE
    =============================== */

    await tx.picklist.update({
      where: { id: picklistId },
      data: {
        status: "COMPLETED",
        locked: false
      }
    });

    /* ===============================
       UPDATE BATCH
    =============================== */

    await tx.dispatchBatch.update({
      where: { id: picklist.batchId },
      data: {
        status: "PICKED"
      }
    });

    /* ===============================
       AUTO INVOICE
    =============================== */

    await autoGenerateInvoiceIfReady(picklist.batchId);

    return {
      success: true,
      message: "Picklist executed safely",
      picklistId
    };

  });
};