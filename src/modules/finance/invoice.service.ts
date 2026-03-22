import { prisma } from "../../core/db/prisma";


/* ===============================
   GENERATE INVOICE
================================ */

export const generateInvoice = async (batchId: string) => {

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId },
    include: {
      orders: {
        include: {
          items: true
        }
      }
    }
  });

  if (!batch) {
    throw new Error("Batch not found");
  }

  if (batch.status !== "READY_FOR_DISPATCH") {
    throw new Error("Batch must be ready for dispatch to generate invoice");
  }

  let totalValue = 0;

  for (const order of batch.orders) {
    for (const item of order.items) {
      totalValue += item.quantity * item.price;
    }
  }

  const invoiceNumber = `INV-${Date.now()}`;

  await prisma.dispatchBatch.update({
    where: { id: batchId },
    data: {
      invoiceNumber,
      invoiceValue: totalValue,
      invoiceDate: new Date()
    }
  });

  return {
    invoiceNumber,
    invoiceValue: totalValue
  };
};


/* ===============================
   MANUAL INVOICE ATTACH
================================ */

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