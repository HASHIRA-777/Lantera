import { Router } from "express";
import PDFDocument from "pdfkit";
import { prisma } from "../../core/db/prisma";
import { TenantRequest } from "../../core/tenant/tenant.middleware";

const router = Router();

/* ======================================
   GET ALL INVOICES
====================================== */

router.get("/", async (req: TenantRequest, res) => {

  try {

    const distributorId = req.tenant?.distributorId;

    const invoices = await prisma.invoice.findMany({
      where: { distributorId },
      include: {
        retailer: {
          include: {
            distributor: true
          }
        },
        items: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json(invoices);

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch invoices" });
  }

});

/* ======================================
   DOWNLOAD PDF (IMPROVED)
====================================== */

router.get("/pdf/:id", async (req, res) => {

  const { id } = req.params;

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      retailer: {
        include: {
          distributor: true
        }
      },
      items: {
        include: { product: true }
      }
    }
  });

  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found" });
  }

  const distributor = invoice.retailer.distributor;

  const doc = new PDFDocument({ margin: 40 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`
  );

  doc.pipe(res);

  /* HEADER */

  doc.fontSize(16).text(distributor.name, { align: "center" });
  doc.fontSize(9).text(`GSTIN: ${distributor.gstin || "N/A"}`, { align: "center" });
  doc.text(`Drug License: ${distributor.drugLicense || "N/A"}`, { align: "center" });

  doc.moveDown();
  doc.text("TAX INVOICE", { align: "center" });

  doc.moveDown();

  /* DETAILS */

  doc.text(`Invoice No : ${invoice.invoiceNumber}`);
  doc.text(`Date       : ${new Date(invoice.createdAt).toDateString()}`);

  doc.moveDown();

  doc.text(`Retailer   : ${invoice.retailer.name}`);
  doc.text(`Phone      : ${invoice.retailer.phone}`);

  doc.moveDown();

  /* ITEMS */

  let y = 200;

  invoice.items.forEach((item) => {

    doc.text(item.product.name, 40, y);
    doc.text(item.quantity.toString(), 200, y);
    doc.text(item.rate.toString(), 250, y);
    doc.text(item.gstRate.toString(), 300, y);
    doc.text(item.total.toString(), 350, y);

    y += 20;

  });

  /* TOTALS */

  y += 20;

  doc.text(`Subtotal : ₹${invoice.subtotal}`, 350, y);
  y += 15;

  doc.text(`CGST : ₹${invoice.cgst}`, 350, y);
  y += 15;

  doc.text(`SGST : ₹${invoice.sgst}`, 350, y);
  y += 15;

  doc.text(`TOTAL : ₹${invoice.total}`, 350, y);

  doc.end();

});

export default router;