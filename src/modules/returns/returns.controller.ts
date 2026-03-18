import { Request, Response } from "express"
import { createSalesReturn } from "./returns.service"

export async function createReturnController(req: any, res: Response) {

  try {

    const distributorId = req.tenant?.distributorId

    const result = await createSalesReturn({
      ...req.body,
      distributorId
    })

    res.json(result)

  } catch (error: any) {

    res.status(400).json({
      error: error.message
    })

  }

}