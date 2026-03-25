import { Router } from "express";
import PDFDocument from "pdfkit";
import { prisma } from "../../core/db/prisma";
import { TenantRequest } from "../../core/tenant/tenant.middleware";
import { authenticate } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../core/tenant/tenant.middleware";

const router = Router();

/* ======================================
   NUMBER → WORDS
====================================== */

function numberToWords(num: number): string {
  const ones = [
    "", "One","Two","Three","Four","Five","Six","Seven","Eight","Nine",
    "Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen",
    "Sixteen","Seventeen","Eighteen","Nineteen"
  ];

  const tens = [
    "","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"
  ];

  if (num === 0) return "Zero";
  if (num < 20) return ones[num];
  if (num < 100)
    return tens[Math.floor(num/10)] + " " + ones[num%10];
  if (num < 1000)
    return ones[Math.floor(num/100)] + " Hundred " + numberToWords(num%100);
  if (num < 100000)
    return numberToWords(Math.floor(num/1000)) + " Thousand " + numberToWords(num%1000);

  return num.toString();
}

/* ======================================
   GET ALL INVOICES
====================================== */

router.get("/", authenticate, tenantMiddleware, async (req: TenantRequest, res) => {
  try {
    const distributorId = req.tenant?.distributorId;

    const invoices = await prisma.invoice.findMany({
      where: { distributorId },
      include: {
        retailer: true,
        items: { include: { product: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(invoices);

  } catch (error: any) {
    console.error("GET INVOICES ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ======================================
   RECORD PAYMENT
====================================== */

router.post("/pay", authenticate, tenantMiddleware, async (req: TenantRequest, res) => {
  try {

    const distributorId = req.tenant?.distributorId;
    const { invoiceId, amount, mode } = req.body;

    if (!distributorId) {
      return res.status(400).json({ error: "Distributor missing" });
    }

    if (!invoiceId || !amount) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId }
    });

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    if (amount > invoice.total) {
      return res.status(400).json({
        error: "Amount exceeds invoice total"
      });
    }

    await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "PAID"
      }
    });

    await prisma.ledgerEntry.create({
      data: {
        distributorId,
        retailerId: invoice.retailerId,
        amount: -amount,
        type: "PAYMENT",
        referenceId: invoiceId
      }
    });

    await prisma.retailer.update({
      where: { id: invoice.retailerId },
      data: {
        outstanding: {
          decrement: amount
        }
      }
    });

    res.json({ message: "Payment recorded" });

  } catch (error: any) {
    console.error("PAYMENT ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ======================================
   CANCEL INVOICE
====================================== */

router.post("/cancel", authenticate, tenantMiddleware, async (req: TenantRequest, res) => {
  try {

    const distributorId = req.tenant?.distributorId;
    const { invoiceId } = req.body;

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { items: true }
    });

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    if (invoice.status === "CANCELLED") {
      return res.json({ message: "Already cancelled" });
    }

    for (const item of invoice.items) {

      if (!item.batchId) continue;

      await prisma.productBatch.update({
        where: { id: item.batchId },
        data: {
          quantity: { increment: item.quantity }
        }
      });

      await prisma.stockMovement.create({
        data: {
          distributorId: distributorId!,
          batchId: item.batchId,
          quantity: item.quantity,
          type: "SALE_RETURN",
          reference: invoiceId
        }
      });

    }

    await prisma.ledgerEntry.create({
      data: {
        distributorId: distributorId!,
        retailerId: invoice.retailerId,
        amount: -invoice.total,
        type: "INVOICE_CANCEL",
        referenceId: invoiceId
      }
    });

    await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "CANCELLED"
      }
    });

    res.json({ message: "Invoice cancelled" });

  } catch (error: any) {
    console.error("CANCEL ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ======================================
   DOWNLOAD PDF
====================================== */

router.get("/pdf/:id", authenticate, tenantMiddleware, async (req, res) => {

  const { id } = req.params;

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      retailer: true,
      items: { include: { product: true } }
    }
  });

  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  const doc = new PDFDocument({ margin: 40, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`
  );

  doc.pipe(res);

  doc.fontSize(16).text("LANTERA PHARMA DISTRIBUTORS", { align: "center" });
  doc.fontSize(9).text("GSTIN: XXXXXXXX", { align: "center" });
  doc.text("Drug License: XXXXXXXX", { align: "center" });

  doc.moveDown();
  doc.fontSize(13).text("TAX INVOICE", { align: "center" });

  doc.moveDown();
  doc.fontSize(9);

  doc.text(`Invoice No : ${invoice.invoiceNumber}`);
  doc.text(`Date       : ${new Date(invoice.createdAt).toDateString()}`);

  doc.moveDown();

  doc.text(`Retailer   : ${invoice.retailer.name}`);
  doc.text(`Phone      : ${invoice.retailer.phone}`);

  doc.end();

});

export default router;