import { prisma } from "../../core/db/prisma";

/* ===============================
   CREATE SALES RETURN + CREDIT NOTE
================================ */

export const createSalesReturn = async (data: any) => {

  const {
    distributorId,
    retailerId,
    invoiceId,
    items
  } = data;

  let totalAmount = 0;

  const returnItems: any[] = [];

  for (const item of items) {

    const product = await prisma.product.findUnique({
      where: { id: item.productId }
    });

    if (!product) {
      throw new Error("Product not found");
    }

    const refund = item.quantity * product.ptr;

    totalAmount += refund;

    returnItems.push({
      productId: item.productId,
      batchId: item.batchId,
      quantity: item.quantity,
      refundAmount: refund
    });

    /* ===============================
       RESTORE STOCK
    =============================== */

    if (item.batchId) {
      await prisma.productBatch.update({
        where: { id: item.batchId },
        data: {
          quantity: {
            increment: item.quantity
          }
        }
      });

      await prisma.stockMovement.create({
        data: {
          batchId: item.batchId,
          distributorId,
          quantity: item.quantity,
          type: "RETURN",
          reference: invoiceId
        }
      });
    }

  }

  /* ===============================
     CREATE SALES RETURN
  =============================== */

  const salesReturn = await prisma.salesReturn.create({
    data: {
      distributorId,
      retailerId,
      invoiceId,
      totalAmount,
      items: {
        create: returnItems
      }
    }
  });

  /* ===============================
     CREDIT NOTE (LEDGER REVERSAL)
  =============================== */

  await prisma.ledgerEntry.create({
    data: {
      distributorId,
      retailerId,
      amount: -totalAmount, // 🔥 reduce receivable
      type: "CREDIT_NOTE",
      referenceId: salesReturn.id
    }
  });

  /* ===============================
     UPDATE RETAILER OUTSTANDING
  =============================== */

  await prisma.retailer.update({
    where: { id: retailerId },
    data: {
      outstanding: {
        decrement: totalAmount
      }
    }
  });

  return {
    message: "Sales return processed",
    creditNoteAmount: totalAmount
  };
};