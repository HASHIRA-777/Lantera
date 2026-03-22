import { Request, Response } from "express"
import { createOrderFromMessage } from "./parser.service"

export const createWhatsappOrder = async (req: Request, res: Response) => {

  try {

    const { message, retailerId } = req.body

    const distributorId = (req as any).tenant?.distributorId

    const order = await createOrderFromMessage(
      retailerId,
      message,
      distributorId
    )

    res.json({
      message: "Order created from WhatsApp",
      order
    })

  } catch (err: any) {

    res.status(400).json({
      error: err.message
    })

  }

}