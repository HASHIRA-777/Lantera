import { prisma } from "../../core/db/prisma"
import { parseMessage } from "./messageParser"

export async function convertMessageToOrder(message: string) {

  const parsed = parseMessage(message)

  const items: any[] = []

  for (const p of parsed) {

    const product = await prisma.product.findFirst({
      where: {
        name: {
          contains: p.name
        }
      }
    })

    if (!product) continue

    items.push({
      productId: product.id,
      product,
      qty: p.qty,
      price: product.ptr
    })

  }

  return items
}


export async function createOrderFromMessage(
  retailerId: string,
  message: string,
  distributorId: string
) {

  const parsedItems = await convertMessageToOrder(message)

  if (parsedItems.length === 0) {
    throw new Error("No valid products found in message")
  }

  let totalValue = 0

  const orderItems = parsedItems.map(i => {

    totalValue += i.price * i.qty

    return {
      productId: i.productId,
      quantity: i.qty,
      price: i.price
    }

  })

  const order = await prisma.order.create({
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
}