import { Request, Response } from 'express';
import { prisma } from '../../core/db/prisma';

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

    const isPayLater = paymentMethod === 'PAY_LATER';

    const result = await prisma.$transaction(async (tx) => {

      const retailer = await tx.retailer.findUnique({
        where: { id: retailerId },
        select: { outstanding: true, creditLimit: true }
      });

      if (!retailer) {
        throw new Error("Retailer not found");
      }

      // ------------------------------
      // CREDIT LIMIT ENFORCEMENT
      // ------------------------------

      if (isPayLater) {

        const projectedOutstanding =
          retailer.outstanding + totalValue;

        if (projectedOutstanding > retailer.creditLimit) {
          throw new Error(
            "Credit limit exceeded. Order cannot be placed."
          );
        }

      }

      const order = await tx.order.create({
        data: {
          retailerId,
          totalValue,
          dispatchSlot,
          paymentStatus: isPayLater ? 'PENDING' : 'PAID',
          status: 'ORDER_PLACED',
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
            amount: totalValue,
            type: 'CREDIT_UTILIZED',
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
      error: error.message || 'Failed to create order'
    });

  }
};


export const getRetailerOrders = async (req: Request, res: Response) => {
  try {

    const { id } = req.params;

    const orders = await prisma.order.findMany({
      where: { retailerId: id },
      include: {
        items: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(orders);

  } catch (error) {

    res.status(500).json({
      error: 'Failed to fetch retailer orders'
    });

  }
};


export const getDistributorOrders = async (req: Request, res: Response) => {
  try {

    const orders = await prisma.order.findMany({
      include: {
        retailer: true,
        items: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json(orders);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to fetch orders"
    });

  }
};


export const updateOrderStatus = async (req: Request, res: Response) => {
  try {

    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      'MERGED',
      'PROCESSING',
      'DISPATCHED',
      'DELIVERED'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Invalid status update'
      });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status }
    });

    res.json(order);

  } catch (error) {

    res.status(500).json({
      error: 'Failed to update order status'
    });

  }
};