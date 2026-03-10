import { Request, Response } from "express";
import { attachInvoice } from "../services/invoice.service";

export const attachInvoiceController = async (req: Request, res: Response) => {

  try {

    const { batchId, invoiceNumber, invoiceValue } = req.body;

    const result = await attachInvoice(batchId, invoiceNumber, invoiceValue);

    res.json(result);

  } catch (error: any) {

    res.status(500).json({
      message: "Invoice attachment failed",
      error: error.message
    });

  }

};