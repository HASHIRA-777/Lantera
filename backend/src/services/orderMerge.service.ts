import { prisma } from '../db/prisma';

export const processOrderMerge = async (orderIds: string[]) => {
  return await prisma.$transaction(async (tx) => {
    const batch = await tx.dispatchBatch.create({
      data: {}
    });

    await tx.order.updateMany({
      where: {
        id: { in: orderIds }
      },
      data: {
        batchId: batch.id,
        status: 'MERGED'
      }
    });

    const updatedBatch = await tx.dispatchBatch.findUnique({
      where: { id: batch.id },
      include: { orders: true }
    });

    return updatedBatch;
  });
};