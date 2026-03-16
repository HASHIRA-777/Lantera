import { Router } from "express"
import PDFDocument from "pdfkit"
import { prisma } from "../../core/db/prisma"
import { TenantRequest } from "../../core/tenant/tenant.middleware"

const router = Router()

/* ======================================
   NUMBER → WORDS
====================================== */

function numberToWords(num: number): string {

  const ones = [
    "", "One","Two","Three","Four","Five","Six","Seven","Eight","Nine",
    "Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen",
    "Sixteen","Seventeen","Eighteen","Nineteen"
  ]

  const tens = [
    "","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"
  ]

  if (num === 0) return "Zero"

  if (num < 20) return ones[num]

  if (num < 100)
    return tens[Math.floor(num/10)] + " " + ones[num%10]

  if (num < 1000)
    return ones[Math.floor(num/100)] + " Hundred " + numberToWords(num%100)

  if (num < 100000)
    return numberToWords(Math.floor(num/1000)) + " Thousand " + numberToWords(num%1000)

  return num.toString()
}

/* ======================================
   GET ALL INVOICES
====================================== */

router.get("/", async (req: TenantRequest, res) => {

  try {

    const distributorId = req.tenant?.distributorId

    const invoices = await prisma.invoice.findMany({
      where: { distributorId },
      include: {
        retailer: true,
        items: { include: { product: true } }
      },
      orderBy: { createdAt: "desc" }
    })

    res.json(invoices)

  } catch (error) {

    res.status(500).json({ error: "Failed to fetch invoices" })

  }

})

/* ======================================
   RECORD PAYMENT
====================================== */

router.post("/pay", async (req: TenantRequest, res) => {

  try {

    const distributorId = req.tenant?.distributorId
    const { invoiceId, amount, mode } = req.body

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId }
    })

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" })
    }

    await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "PAID"
      }
    })

    await prisma.ledgerEntry.create({
      data: {
        distributorId: distributorId!,
        retailerId: invoice.retailerId,
        amount: -amount,
        type: "PAYMENT",
        referenceId: invoiceId
      }
    })

    await prisma.retailer.update({
      where: { id: invoice.retailerId },
      data: {
        outstanding: {
          decrement: amount
        }
      }
    })

    res.json({ message: "Payment recorded" })

  } catch (error) {

    res.status(500).json({ error: "Payment failed" })

  }

})

/* ======================================
   CANCEL INVOICE
====================================== */

router.post("/cancel", async (req: TenantRequest, res) => {

  try {

    const distributorId = req.tenant?.distributorId
    const { invoiceId } = req.body

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: { items: true }
    })

    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" })
    }

    if (invoice.status === "CANCELLED") {
      return res.json({ message: "Already cancelled" })
    }

    /* restore stock */

    for (const item of invoice.items) {

      if (!item.batchId) continue

      await prisma.productBatch.update({
        where: { id: item.batchId },
        data: {
          quantity: { increment: item.quantity }
        }
      })

      await prisma.stockMovement.create({
        data: {
          distributorId: distributorId!,
          batchId: item.batchId,
          quantity: item.quantity,
          type: "SALE_RETURN",
          reference: invoiceId
        }
      })

    }

    /* reverse ledger */

    await prisma.ledgerEntry.create({
      data: {
        distributorId: distributorId!,
        retailerId: invoice.retailerId,
        amount: -invoice.total,
        type: "INVOICE_CANCEL",
        referenceId: invoiceId
      }
    })

    await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "CANCELLED"
      }
    })

    res.json({ message: "Invoice cancelled" })

  } catch (error) {

    res.status(500).json({ error: "Cancellation failed" })

  }

})

/* ======================================
   DOWNLOAD PDF
====================================== */

router.get("/pdf/:id", async (req, res) => {

  const { id } = req.params

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      retailer: true,
      items: { include: { product: true } }
    }
  })

  if (!invoice) {
    return res.status(404).json({ error: "Invoice not found" })
  }

  const doc = new PDFDocument({ margin: 40, size: "A4" })

  res.setHeader("Content-Type", "application/pdf")
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`
  )

  doc.pipe(res)

  doc.fontSize(16).text("LANTERA PHARMA DISTRIBUTORS", { align: "center" })
  doc.fontSize(9).text("GSTIN: XXXXXXXX", { align: "center" })
  doc.text("Drug License: XXXXXXXX", { align: "center" })

  doc.moveDown()

  doc.fontSize(13).text("TAX INVOICE", { align: "center" })

  doc.moveDown()

  doc.fontSize(9)

  doc.text(`Invoice No : ${invoice.invoiceNumber}`)
  doc.text(`Date       : ${new Date(invoice.createdAt).toDateString()}`)

  doc.moveDown()

  doc.text(`Retailer   : ${invoice.retailer.name}`)
  doc.text(`Phone      : ${invoice.retailer.phone}`)

  doc.moveDown()

  const tableTop = 210

  const columns = [
    { label: "Product", x: 40 },
    { label: "Batch", x: 150 },
    { label: "Exp", x: 200 },
    { label: "HSN", x: 240 },
    { label: "Qty", x: 290 },
    { label: "Rate", x: 330 },
    { label: "Disc%", x: 380 },
    { label: "GST%", x: 430 },
    { label: "Amount", x: 480 }
  ]

  columns.forEach(col => {
    doc.text(col.label, col.x, tableTop)
  })

  doc.moveTo(40, tableTop - 5).lineTo(540, tableTop - 5).stroke()
  doc.moveTo(40, tableTop + 12).lineTo(540, tableTop + 12).stroke()

  let y = tableTop + 20

  invoice.items.forEach((item) => {

    doc.fontSize(9)

    doc.text(item.product.name, 40, y)
    doc.text(item.batchId || "-", 150, y)
    doc.text("-", 200, y)
    doc.text(item.hsnCode || "3004", 240, y)
    doc.text(item.quantity.toString(), 290, y)
    doc.text(item.rate.toString(), 330, y)
    doc.text(item.discount.toString(), 380, y)
    doc.text(item.gstRate.toString(), 430, y)
    doc.text(item.total.toString(), 480, y)

    y += 18

    doc.moveTo(40, y).lineTo(540, y).stroke()

  })

  y += 20

  doc.fontSize(10)

  doc.text(`Taxable Amount : ₹${invoice.subtotal}`, 360, y)
  y += 15

  doc.text(`CGST           : ₹${invoice.cgst}`, 360, y)
  y += 15

  doc.text(`SGST           : ₹${invoice.sgst}`, 360, y)
  y += 15

  doc.text(`Roundoff       : ₹${invoice.roundoff}`, 360, y)
  y += 15

  doc.fontSize(11).text(`TOTAL          : ₹${invoice.total}`, 360, y)

  y += 30

  const words = numberToWords(Math.floor(invoice.total))

  doc.fontSize(9).text(
    `Amount in Words : ${words} Rupees Only`,
    40,
    y
  )

  y += 40

  doc.text("Bank Details:", 40, y)
  doc.text("Account Name : Lantera Pharma Distributors", 40, y + 15)
  doc.text("Account No   : XXXXXXXX", 40, y + 30)

  doc.text("Authorized Signatory", 420, y + 40)

  doc.end()

})

export default router