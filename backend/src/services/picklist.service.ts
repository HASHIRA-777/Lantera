import { prisma } from '../db/prisma';

export const buildPicklist = async () => {
  const groupedItems = await prisma.orderItem.groupBy({
    by: ['productId'],
    where: {
      order: {
        status: 'ORDER_PLACED'
      }
    },
    _sum: {
      quantity: true
    }
  });

  const productIds = groupedItems.map(item => item.productId);
  
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true }
  });

  const picklist = groupedItems.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      productId: item.productId,
      productName: product?.name || 'Unknown Product',
      totalQuantity: item._sum.quantity || 0
    };
  });

  return picklist;
};