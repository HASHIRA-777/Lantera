import { Request, Response } from 'express';
import { prisma } from '../db/prisma';

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { retailerId, items, paymentMethod, dispatchSlot } = req.body;

    let totalValue = 0;
    // Map the incoming cart items to Prisma's expected format
    const orderItemsData = items.map((item: any) => {
      const price = item.product.ptr;
      const quantity = item.qty;
      totalValue += price * quantity;
      return {
        productId: item.product.id,
        quantity: quantity,
        price: price
      };
    });

    const isPayLater = paymentMethod === 'PAY_LATER';

    // Execute order creation and ledger updates in a single transaction
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          retailerId,
          totalValue,
          dispatchSlot,
          paymentStatus: isPayLater ? 'PENDING' : 'PAID',
          status: 'ORDER_PLACED',
          items: { 
            create: orderItemsData // <--- Uses the mapped array
          }
        },
        include: { items: true }
      });

      if (isPayLater) {
        await tx.retailer.update({
          where: { id: retailerId },
          data: { outstanding: { increment: totalValue } }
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

export const getRetailerOrders = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const orders = await prisma.order.findMany({
      where: { retailerId: id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch retailer orders' });
  }
};

export const getDistributorOrders = async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { status: { in: ['ORDER_PLACED', 'MERGED', 'PROCESSING'] } },
      include: { items: { include: { product: true } }, retailer: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch distributor orders' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['MERGED', 'PROCESSING', 'DISPATCHED', 'DELIVERED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status update' });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status }
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
};