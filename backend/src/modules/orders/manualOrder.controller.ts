export const createManualOrder = async (req: TenantRequest, res: Response) => {

  try {

    const distributorId = req.tenant?.distributorId

    const { retailerId, items } = req.body

    let totalValue = 0

    const orderItems = items.map((i: any) => {

      totalValue += i.price * i.quantity

      return {
        productId: i.productId,
        quantity: i.quantity,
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

    res.json(order)

  } catch (error) {

    console.error(error)

    res.status(500).json({
      error: "Failed to create manual order"
    })

  }

}