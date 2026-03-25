import { prisma } from "../../core/db/prisma";

function getFinancialYear() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  if (month >= 4) {
    return `${year}-${(year + 1).toString().slice(-2)}`;
  } else {
    return `${year - 1}-${year.toString().slice(-2)}`;
  }
}

/* ===============================
   GENERATE INVOICE (ERP STYLE)
================================ */

export const generateInvoice = async (batchId: string) => {

  return prisma.$transaction(async (tx) => {

    const batch = await tx.dispatchBatch.findUnique({
      where: { id: batchId },
      include: {
        orders: {
          include: {
            items: true
          }
        }
      }
    });

    if (!batch) throw new Error("Batch not found");

    if (batch.status !== "READY_FOR_DISPATCH") {
      throw new Error("Batch must be ready for dispatch");
    }

    // ❗ Prevent duplicate invoice
    if (batch.invoiceNumber) {
      return {
        invoiceNumber: batch.invoiceNumber,
        invoiceValue: batch.invoiceValue
      };
    }

    // ✅ SAFE retailer extraction
    const retailerId = batch.orders[0]?.retailerId;
    if (!retailerId) throw new Error("No retailer found in batch");

    const invoiceItems: any[] = [];

    let subtotal = 0;
    let totalCgst = 0;
    let totalSgst = 0;

    /* ====================================
        BUILD INVOICE ITEMS (FROM PICKLIST)
       ==================================== */

const picklist = await tx.picklist.findFirst({
  where: {
    batchId: batchId,
    distributorId: batch.distributorId
  },
  include: {
    items: true
  }
});

if (!picklist) throw new Error("Picklist not found");

for (const item of picklist.items) {

  const product = await tx.product.findUnique({
    where: { id: item.productId }
  });

  if (!product) throw new Error("Product not found");

  // ✅ Use PTR from product (ERP standard)
  const rate = product.ptr;

  const base = item.requiredQty * rate;

  const discountPercent = product.discount || 0;
  const discountAmount = (base * discountPercent) / 100;

  const taxable = base - discountAmount;

  const gstRate = product.gstRate || 0;

  const cgst = (taxable * gstRate) / 200;
  const sgst = (taxable * gstRate) / 200;

  const total = taxable + cgst + sgst;

  subtotal += taxable;
  totalCgst += cgst;
  totalSgst += sgst;

  invoiceItems.push({
    productId: item.productId,
    quantity: item.requiredQty,
    rate,
    mrp: product.mrp,
    discount: discountPercent,
    gstRate,
    hsnCode: product.hsnCode || "3004",

    // ✅ CRITICAL: batch traceability
    batchId: item.batchId,

    total,

    distributorId: batch.distributorId
  });
}

    const grandTotal = subtotal + totalCgst + totalSgst;
    const roundoff = Math.round(grandTotal) - grandTotal;
    const finalTotal = grandTotal + roundoff;

    /* ===============================
       INVOICE NUMBERING
    =============================== */

    const prefix = "INV";
    const financialYear = getFinancialYear();

    let series = await tx.invoiceSeries.findFirst({
      where: {
        distributorId: batch.distributorId,
        prefix,
        financialYear
      }
    });

    if (!series) {
      series = await tx.invoiceSeries.create({
        data: {
          distributorId: batch.distributorId,
          prefix,
          financialYear,
          currentNumber: 0
        }
      });
    }

    const nextNumber = series.currentNumber + 1;

    await tx.invoiceSeries.update({
      where: { id: series.id },
      data: { currentNumber: nextNumber }
    });

    const padded = String(nextNumber).padStart(4, "0");
    const invoiceNumber = `${prefix}/${financialYear}/${padded}`;

    /* ===============================
       CREATE INVOICE
    =============================== */

    const invoice = await tx.invoice.create({
      data: {
        invoiceNumber,
        retailerId,
        distributorId: batch.distributorId,

        subtotal,
        cgst: totalCgst,
        sgst: totalSgst,
        roundoff,
        total: finalTotal,

        status: "UNPAID",

        items: {
          create: invoiceItems
        }
      }
    });

    /* ===============================
       UPDATE BATCH
    =============================== */

    await tx.dispatchBatch.update({
      where: { id: batchId },
      data: {
        invoiceNumber,
        invoiceValue: finalTotal,
        invoiceDate: new Date()
      }
    });

    /* ===============================
       LEDGER ENTRY
    =============================== */

    await tx.ledgerEntry.create({
      data: {
        distributorId: batch.distributorId,
        retailerId,
        amount: finalTotal,
        type: "SALE",
        referenceId: invoice.id
      }
    });

    /* ===============================
       UPDATE OUTSTANDING
    =============================== */

    await tx.retailer.update({
      where: { id: retailerId },
      data: {
        outstanding: {
          increment: finalTotal
        }
      }
    });

    return {
      invoiceNumber,
      invoiceValue: finalTotal,
      invoiceId: invoice.id
    };

  });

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

  if (!batch) throw new Error("Batch not found");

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