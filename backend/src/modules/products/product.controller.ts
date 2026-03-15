import { Request, Response } from "express"
import { prisma } from "../../core/db/prisma"

export const createProduct = async (req: Request, res: Response) => {

  try {

    const distributorId = (req as any).tenant?.distributorId

    const { name, manufacturer, ptr, mrp } = req.body

    const product = await prisma.product.create({
      data: {
        name,
        manufacturer,
        ptr,
        mrp,
        distributorId
      }
    })

    res.json(product)

  } catch (err) {

    res.status(500).json({
      error: "Failed to create product"
    })

  }

}