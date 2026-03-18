import { Request, Response } from "express";
import { attachInvoice } from "./invoice.service";

export const attachInvoiceController = async (req: Request, res: Response) => {
  try {
    const { batchId, invoiceNumber, invoiceValue } = req.body;

    const result = await attachInvoice(batchId, invoiceNumber, invoiceValue);

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to attach invoice"
    });

  }
};