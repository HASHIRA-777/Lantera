import { prisma } from "../../core/db/prisma";

/* ===============================
   SCHEME ENGINE
================================ */

const applyScheme = (qty: number, scheme?: string) => {

  if (!scheme) return { billedQty: qty, freeQty: 0 };

  const parts = scheme.split("+");

  if (parts.length !== 2) return { billedQty: qty, freeQty: 0 };

  const buy = parseInt(parts[0]);
  const free = parseInt(parts[1]);

  if (!buy || !free) return { billedQty: qty, freeQty: 0 };

  const freeUnits = Math.floor(qty / buy) * free;

  return {
    billedQty: qty,
    freeQty: freeUnits
  };
};

/* ===============================
   GENERATE INVOICE
================================ */

export const generateInvoice = async (batchId: string) => {

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId },
    include: {
      orders: {
        include: {
          items: {
            include: { product: true }
          }
        }
      }
    }
  });

  if (!batch) throw new Error("Batch not found");
  if (!batch.orders.length) throw new Error("No orders in batch");

  const retailerId = batch.orders[0].retailerId;
  const distributorId = batch.distributorId;

  const distributor = await prisma.distributor.findUnique({
    where: { id: distributorId }
  });

  const retailer = await prisma.retailer.findUnique({
    where: { id: retailerId }
  });

  const sameState =
    distributor?.state &&
    retailer?.state &&
    distributor.state === retailer.state;

  let subtotal = 0;
  let sgst = 0;
  let cgst = 0;
  let igst = 0;

  const invoiceItems: any[] = [];

  for (const order of batch.orders) {
    for (const item of order.items) {

      const product = item.product;

      /* ===============================
         FIX 1: HANDLE NULL SCHEME
      =============================== */

      const { billedQty, freeQty } = applyScheme(
        item.quantity,
        product.scheme || undefined
      );

      /* ===============================
         DISCOUNT ENGINE
      =============================== */

      const discountPercent = retailer?.discountPercent || 0;

      const baseRate = product.ptr;

      const discountedRate =
        baseRate - (baseRate * discountPercent) / 100;

      const rate = discountedRate; // ✅ FIX 2

      const amount = billedQty * rate;

      /* ===============================
         GST
      =============================== */

      const gstRate = product.gstRate || 12;
      const gstAmount = (amount * gstRate) / 100;

      if (sameState) {
        sgst += gstAmount / 2;
        cgst += gstAmount / 2;
      } else {
        igst += gstAmount;
      }

      subtotal += amount;

      invoiceItems.push({
        productId: product.id,
        quantity: billedQty,
        freeQty,
        rate,
        mrp: product.mrp,
        discount: discountPercent,
        gstRate,
        hsnCode: product.hsnCode || "3004",
        total: amount,
        margin: product.mrp - rate // ✅ FIX 3
      });

    }
  }

  const roundoff =
    Math.round(subtotal + sgst + cgst + igst) -
    (subtotal + sgst + cgst + igst);

  const total = subtotal + sgst + cgst + igst + roundoff;

  const invoiceNumber = `INV-${Date.now()}`;

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      distributorId,
      retailerId,
      dispatchBatchId: batchId,
      subtotal,
      sgst,
      cgst,
      igst,
      roundoff,
      total,
      placeOfSupply: retailer?.state,
      items: {
        create: invoiceItems
      }
    },
    include: { items: true }
  });

  /* ===============================
     LEDGER
  =============================== */

  await prisma.ledgerEntry.create({
    data: {
      distributorId,
      retailerId,
      amount: total,
      type: "SALE",
      referenceId: invoice.id
    }
  });

  /* ===============================
     UPDATE BATCH
  =============================== */

  await prisma.dispatchBatch.update({
    where: { id: batchId },
    data: {
      status: "INVOICED",
      invoiceNumber,
      invoiceValue: total,
      invoiceDate: new Date()
    }
  });

  return invoice;
};

/* ===============================
   AUTO GENERATE
================================ */

export const autoGenerateInvoiceIfReady = async (batchId: string) => {

  const batch = await prisma.dispatchBatch.findUnique({
    where: { id: batchId }
  });

  if (!batch) return;
  if (batch.status !== "PICKED") return;

  return generateInvoice(batchId);
};