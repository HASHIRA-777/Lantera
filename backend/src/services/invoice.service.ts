import { prisma } from "../db/prisma";

export const attachInvoice = async (
  batchId: string,
  invoiceNumber: string,
  invoiceValue: number
) => {

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId }
  });

  if (!batch) {
    throw new Error("Batch not found");
  }

  await prisma.dispatchBatch.update({
    where: { id: batchId },
    data: {
      invoiceNumber,
      invoiceValue,
      invoiceDate: new Date()
    }
  });

  return {
    message: "Invoice attached successfully"
  };
};