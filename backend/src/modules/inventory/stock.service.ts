import { prisma } from "../../core/db/prisma";

export const moveStock = async ({
  batchId,
  quantity,
  type,
  reference
}: {
  batchId: string;
  quantity: number;
  type: "SALE" | "PURCHASE" | "RETURN" | "ADJUSTMENT";
  reference?: string;
}) => {

  return prisma.$transaction(async (tx) => {

    const batch = await tx.productBatch.findUnique({
      where: { id: batchId }
    });

    if (!batch) throw new Error("Batch not found");

    const newQty =
      type === "SALE"
        ? batch.quantity - quantity
        : batch.quantity + quantity;

    if (newQty < 0) {
      throw new Error("Insufficient stock");
    }

    await tx.productBatch.update({
      where: { id: batchId },
      data: { quantity: newQty }
    });

    await tx.stockMovement.create({
      data: {
        batchId,
        distributorId: batch.distributorId,
        quantity: type === "SALE" ? -quantity : quantity,
        type,
        reference
      }
    });

    return { success: true };
  });
};