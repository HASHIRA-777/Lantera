import { Request, Response } from "express";
import { recordPayment } from "./payment.service";

export const recordPaymentController = async (req: Request, res: Response) => {

  try {

    const distributorId = (req as any).tenant?.distributorId;

    const { retailerId, amount, referenceId } = req.body;

    const result = await recordPayment(
      retailerId,
      distributorId,
      Number(amount),
      referenceId
    );

    res.json(result);

  } catch (error: any) {

    res.status(400).json({
      error: error.message
    });

  }

};