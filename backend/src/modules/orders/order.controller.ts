import { Request, Response } from "express";
import { prisma } from "../../core/db/prisma";

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { retailerId, items, paymentMethod, dispatchSlot } = req.body;

    let totalValue = 0;

    const orderItemsData = items.map((item: any) => {
      const price = item.product.ptr;
      const quantity = item.qty;

      totalValue += price * quantity;

      return {
        productId: item.product.id,
        quantity,
        price
      };
    });

    const isPayLater = paymentMethod === "PAY_LATER";

    const result = await prisma.$transaction(async (tx: any) => {

      const retailer = await tx.retailer.findUnique({
        where: { id: retailerId },
        select: {
          outstanding: true,
          creditLimit: true,
          distributorId: true
        }
      });

      if (!retailer) {
        throw new Error("Retailer not found");
      }

      const distributorId = retailer.distributorId;

      if (isPayLater) {

        const projectedOutstanding =
          retailer.outstanding + totalValue;

        if (projectedOutstanding > retailer.creditLimit) {
          throw new Error("Credit limit exceeded");
        }

      }

      const order = await tx.order.create({
        data: {
          retailerId,
          distributorId,
          totalValue,
          dispatchSlot,
          paymentStatus: isPayLater ? "PENDING" : "PAID",
          status: "ORDER_PLACED",
          items: {
            create: orderItemsData
          }
        },
        include: { items: true }
      });

      if (isPayLater) {

        await tx.retailer.update({
          where: { id: retailerId },
          data: {
            outstanding: { increment: totalValue }
          }
        });

        await tx.ledgerEntry.create({
          data: {
            retailerId,
            distributorId,
            amount: totalValue,
            type: "CREDIT_UTILIZED",
            referenceId: order.id
          }
        });

      }

      return order;

    });

    res.status(201).json(result);

  } catch (error: any) {

    console.error(error);

    res.status(400).json({
      error: error.message || "Failed to create order"
    });

  }
};