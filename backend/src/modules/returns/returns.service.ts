import { prisma } from "../../core/db/prisma"

export async function createSalesReturn(data: any) {

  const { invoiceId, items, distributorId } = data

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId }
  })

  if (!invoice) {
    throw new Error("Invoice not found")
  }

  let total = 0

  const returnItems: any[] = []

  for (const item of items) {

    const batch = await prisma.productBatch.findUnique({
      where: { id: item.batchId }
    })

    if (!batch) throw new Error("Batch not found")

    const amount = item.quantity * item.rate

    total += amount

    returnItems.push({
      productId: item.productId,
      batchId: item.batchId,
      quantity: item.quantity,
      amount
    })

    /* restore stock */

    await prisma.productBatch.update({
      where: { id: item.batchId },
      data: {
        quantity: { increment: item.quantity }
      }
    })

    await prisma.stockMovement.create({
      data: {
        batchId: item.batchId,
        distributorId,
        quantity: item.quantity,
        type: "SALES_RETURN",
        reference: invoiceId
      }
    })

  }

  const salesReturn = await prisma.salesReturn.create({
    data: {
      invoiceId,
      retailerId: invoice.retailerId,
      distributorId,
      totalAmount: total,
      items: {
        create: returnItems
      }
    },
    include: { items: true }
  })

  /* ledger credit */

  await prisma.ledgerEntry.create({
    data: {
      retailerId: invoice.retailerId,
      distributorId,
      amount: -total,
      type: "SALES_RETURN",
      referenceId: salesReturn.id
    }
  })

  await prisma.retailer.update({
    where: { id: invoice.retailerId },
    data: {
      outstanding: {
        decrement: total
      }
    }
  })

  return salesReturn

}