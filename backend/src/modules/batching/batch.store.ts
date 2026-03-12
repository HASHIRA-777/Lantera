import { prisma } from "../../core/db/prisma";

export const saveBatch = async (batchId: string, orderIds: string[]) => {

  await prisma.order.updateMany({
    where: {
      id: { in: orderIds }
    },
    data: {
      batchId: batchId,
      status: "MERGED"
    }
  });

  return batchId;
};

export const getAllBatches = async () => {
  return prisma.dispatchBatch.findMany({
    include: {
      orders: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });
};

export const getBatch = async (batchId: string) => {
  return prisma.dispatchBatch.findUnique({
    where: { id: batchId },
    include: {
      orders: true
    }
  });
};

export const updateBatchStatus = async (batchId: string, status: string) => {
  return prisma.dispatchBatch.update({
    where: { id: batchId },
    data: { status }
  });
};