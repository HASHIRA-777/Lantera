import { prisma } from '../../core/db/prisma';

export const buildPicklist = async (batchId: string) => {

  const existing = await prisma.picklist.findFirst({
  where: { batchId }
});

if (existing) {
  return prisma.picklistItem.findMany({
    where: { picklistId: existing.id },
    include: { product: true }
  });
}


  // 1️⃣ aggregate order items
  const groupedItems = await prisma.orderItem.groupBy({
    by: ['productId'],
    where: {
      order: {
        batchId: batchId,
        status: 'pending'
      }
    },
    _sum: {
      quantity: true
    }
  });

  if (groupedItems.length === 0) {
  throw new Error("No order items found for this batch")
}

  // 2️⃣ create picklist record
  const picklist = await prisma.picklist.create({
    data: {
      batchId: batchId
    }
  });

  // 3️⃣ create picklist items
  const picklistItems = await Promise.all(
    groupedItems.map(item =>
      prisma.picklistItem.create({
        data: {
          picklistId: picklist.id,
          productId: item.productId,
          requiredQty: item._sum.quantity || 0
        }
      })
    )
  );

  // 4️⃣ fetch product names
  const products = await prisma.product.findMany({
    where: { id: { in: groupedItems.map(i => i.productId) } },
    select: { id: true, name: true }
  });

  // 5️⃣ format response
  const result = picklistItems.map(item => {
    const product = products.find(p => p.id === item.productId);

    return {
      picklistItemId: item.id,
      productId: item.productId,
      productName: product?.name || "Unknown Product",
      requiredQty: item.requiredQty,
      pickedQty: item.pickedQty
    };
  });

  return result;
};