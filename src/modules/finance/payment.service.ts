import { prisma } from "../../core/db/prisma";

/* ===============================
   RECORD PAYMENT
================================ */

export const recordPayment = async (
  retailerId: string,
  distributorId: string,
  amount: number,
  referenceId?: string
) => {

  return prisma.$transaction(async (tx) => {

    const retailer = await tx.retailer.findUnique({
      where: { id: retailerId }
    });

    if (!retailer) {
      throw new Error("Retailer not found");
    }

    if (!distributorId) {
      throw new Error("Distributor context missing");
    }

    if (amount <= 0) {
      throw new Error("Invalid payment amount");
    }

    /* ===============================
       LEDGER ENTRY (PAYMENT)
    =============================== */

    await tx.ledgerEntry.create({
      data: {
        retailerId,
        distributorId,
        amount,
        type: "CREDIT",
        referenceId
      }
    });

    /* ===============================
       UPDATE OUTSTANDING
    =============================== */

    const updated = await tx.retailer.update({
      where: { id: retailerId },
      data: {
        outstanding: {
          decrement: amount
        }
      }
    });

    if (updated.outstanding < 0) {
      throw new Error("Overpayment detected");
    }

    return {
      success: true,
      message: "Payment recorded successfully",
      outstanding: updated.outstanding
    };

  });

};