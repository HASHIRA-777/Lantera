import { prisma } from "../../core/db/prisma";

type QuantityMap = Record<string, number>;

type Shortage = {
  productId: string;
  productName: string;
  requiredQty: number;
  availableQty: number;
  deficitQty: number;
};

function addQty(map: QuantityMap, productId: string, qty: number) {
  map[productId] = (map[productId] || 0) + qty;
}

function calculateShortages(
  requiredMap: QuantityMap,
  availableMap: QuantityMap,
  productNameMap: Map<string, string>
): Shortage[] {
  const shortages: Shortage[] = [];

  for (const [productId, requiredQty] of Object.entries(requiredMap)) {
    const availableQty = availableMap[productId] || 0;

    if (requiredQty > availableQty) {
      shortages.push({
        productId,
        productName: productNameMap.get(productId) || productId,
        requiredQty,
        availableQty,
        deficitQty: requiredQty - availableQty
      });
    }
  }

  return shortages;
}

function summarizeShortages(shortages: Shortage[]) {
  return shortages
    .map(
      s =>
        `${s.productName} short by ${s.deficitQty} ` +
        `(required ${s.requiredQty}, available ${s.availableQty})`
    )
    .join("; ");
}

export const buildPicklist = async (batchId: string) => {

  return prisma.$transaction(async (tx) => {

    const batch = await tx.dispatchBatch.findUnique({
      where: { id: batchId },
      select: { distributorId: true }
    });

    if (!batch) {
      throw new Error("Batch not found");
    }

    const distributorId = batch.distributorId;

    const existing = await tx.picklist.findFirst({
      where: {
        batchId,
        distributorId
      }
    });

    if (existing) {
      return tx.picklistItem.findMany({
        where: {
          picklistId: existing.id,
          distributorId
        },
        include: { product: true }
      });
    }

    const groupedItems = await tx.orderItem.groupBy({
      by: ["productId"],
      where: {
        distributorId,
        order: {
          batchId,
          distributorId
        }
      },
      _sum: {
        quantity: true
      }
    });

    if (groupedItems.length === 0) {
      throw new Error("No order items found for this batch");
    }

    const requiredMap: QuantityMap = {};
    const productIds = groupedItems.map(item => item.productId);

    for (const item of groupedItems) {
      addQty(requiredMap, item.productId, item._sum.quantity || 0);
    }

    const productRows = await tx.product.findMany({
      where: {
        distributorId,
        id: { in: productIds }
      },
      select: {
        id: true,
        name: true
      }
    });

    const productNameMap = new Map(
      productRows.map(p => [p.id, p.name])
    );

    const availableRows = await tx.productBatch.groupBy({
      by: ["productId"],
      where: {
        distributorId,
        productId: { in: productIds },
        quantity: { gt: 0 }
      },
      _sum: {
        quantity: true
      }
    });

    const availableMap: QuantityMap = {};
    for (const row of availableRows) {
      availableMap[row.productId] = row._sum.quantity || 0;
    }

    for (const productId of productIds) {
      if (!(productId in availableMap)) {
        availableMap[productId] = 0;
      }
    }

    const shortages = calculateShortages(
      requiredMap,
      availableMap,
      productNameMap
    );

    if (shortages.length > 0) {
      throw new Error(
        `Insufficient stock for batch: ${summarizeShortages(shortages)}`
      );
    }

    const picklist = await tx.picklist.create({
      data: {
        batchId,
        distributorId
      }
    });

    for (const item of groupedItems) {

      let remainingQty = item._sum.quantity || 0;

      const batches = await tx.productBatch.findMany({
        where: {
          productId: item.productId,
          distributorId,
          quantity: { gt: 0 }
        },
        orderBy: {
          expiryDate: "asc"
        }
      });

      for (const batchItem of batches) {

        if (remainingQty <= 0) break;

        const available = batchItem.quantity;
        const allocate = Math.min(available, remainingQty);

        await tx.picklistItem.create({
          data: {
            picklistId: picklist.id,
            productId: item.productId,
            batchId: batchItem.id,
            requiredQty: allocate,
            pickedQty: 0,
            distributorId
          }
        });

        remainingQty -= allocate;
      }

      if (remainingQty > 0) {
        throw new Error(
          `Insufficient stock for product ${item.productId}`
        );
      }
    }

    return tx.picklistItem.findMany({
      where: {
        picklistId: picklist.id,
        distributorId
      },
      include: {
        product: true
      }
    });

  });
};