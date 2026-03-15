import { Request, Response } from "express";
import { prisma } from "../../core/db/prisma";

/* ===============================
   GET RETAILER OUTSTANDING
================================ */

export const getOutstanding = async (req: Request, res: Response) => {

  const retailer = await prisma.retailer.findUnique({
    where: { id: req.params.retailerId },
    select: {
      outstanding: true,
      creditLimit: true
    }
  });

  if (!retailer) {
    return res.status(404).json({
      error: "Retailer not found"
    });
  }

  res.json(retailer);
};


/* ===============================
   CREATE LEDGER ENTRY
================================ */

export const createLedgerEntry = async (req: Request, res: Response) => {

  const { retailerId, amount, type, referenceId } = req.body;

  const retailer = await prisma.retailer.findUnique({
    where: { id: retailerId },
    select: {
      id: true,
      distributorId: true
    }
  });

  if (!retailer) {
    return res.status(404).json({
      error: "Retailer not found"
    });
  }

  const ledgerEntry = await prisma.ledgerEntry.create({
    data: {
      retailerId: retailer.id,
      distributorId: retailer.distributorId,
      amount,
      type,
      referenceId
    }
  });

  await prisma.retailer.update({
    where: { id: retailer.id },
    data: {
      outstanding: {
        increment: amount
      }
    }
  });

  res.json({
    message: "Ledger entry created",
    ledgerEntry
  });

};