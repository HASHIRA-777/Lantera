import { prisma } from "../../core/db/prisma"
import { parseMessage } from "./messageParser"

/* ===============================
   CONVERT MESSAGE → ITEMS (SAFE)
================================ */

export async function convertMessageToOrder(
  message: string,
  distributorId: string
) {

  const parsed = parseMessage(message)

  const items: any[] = []

  for (const p of parsed) {

    const product = await prisma.product.findFirst({
      where: {
        distributorId,
        name: {
          contains: p.name
        }
      }
    })

    if (!product) {
      throw new Error(`Product not found: ${p.name}`)
    }

    items.push({
      productId: product.id,
      product,
      qty: p.qty,
      price: product.ptr,
      distributorId
    })

  }

  return items
}


/* ===============================
   CREATE ORDER FROM WHATSAPP (SAFE)
================================ */

export async function createOrderFromMessage(
  retailerId: string,
  message: string,
  distributorId: string
) {

  return prisma.$transaction(async (tx) => {

    // ✅ validate retailer belongs to distributor
    const retailer = await tx.retailer.findFirst({
      where: {
        id: retailerId,
        distributorId
      }
    })

    if (!retailer) {
      throw new Error("Invalid retailer for this distributor")
    }

    const parsedItems = await convertMessageToOrder(
      message,
      distributorId
    )

    if (parsedItems.length === 0) {
      throw new Error("No valid products found in message")
    }

    let totalValue = 0

    const orderItems = parsedItems.map(i => {

      totalValue += i.price * i.qty

      return {
        productId: i.productId,
        quantity: i.qty,
        price: i.price,
        distributorId
      }

    })

    const order = await tx.order.create({
      data: {
        retailerId,
        distributorId,
        totalValue,
        dispatchSlot: "MORNING",
        paymentStatus: "PENDING",
        status: "ORDER_PLACED",
        items: {
          create: orderItems
        }
      },
      include: {
        items: true
      }
    })

    return order

  })

}