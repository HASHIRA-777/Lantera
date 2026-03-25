import { prisma } from "../../core/db/prisma";
import { buildPicklist } from "../warehouse/picklist.service";

/* ===============================
   SMART AUTO BATCHING ENGINE
================================ */

const MAX_ORDERS_PER_BATCH = 20;

type QuantityMap = Record<string, number>;

type StockShortage = {
  productId: string;
  productName: string;
  requiredQty: number;
  availableQty: number;
  deficitQty: number;
};

function addQty(map: QuantityMap, productId: string, qty: number) {
  map[productId] = (map[productId] || 0) + qty;
}

function buildQuantityMap(items: { productId: string; quantity: number }[]) {
  const map: QuantityMap = {};

  for (const item of items) {
    addQty(map, item.productId, item.quantity);
  }

  return map;
}

function calculateShortages(
  requiredMap: QuantityMap,
  availableMap: QuantityMap,
  productNameMap: Map<string, string>
): StockShortage[] {
  const shortages: StockShortage[] = [];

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

function summarizeShortages(shortages: StockShortage[]) {
  return shortages
    .map(
      s =>
        `${s.productName} short by ${s.deficitQty} ` +
        `(required ${s.requiredQty}, available ${s.availableQty})`
    )
    .join("; ");
}

async function getProductNameMap(distributorId: string, productIds: string[]) {
  if (productIds.length === 0) return new Map<string, string>();

  const products = await prisma.product.findMany({
    where: {
      distributorId,
      id: { in: productIds }
    },
    select: {
      id: true,
      name: true
    }
  });

  return new Map(products.map(p => [p.id, p.name]));
}

async function getAvailableStockMap(distributorId: string, productIds: string[]) {
  const stockMap: QuantityMap = {};

  if (productIds.length === 0) return stockMap;

  const rows = await prisma.productBatch.groupBy({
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

  for (const row of rows) {
    stockMap[row.productId] = row._sum.quantity || 0;
  }

  for (const productId of productIds) {
    if (!(productId in stockMap)) {
      stockMap[productId] = 0;
    }
  }

  return stockMap;
}

async function getBatchDemandMap(batchId: string, distributorId: string) {
  const orders = await prisma.order.findMany({
    where: {
      batchId,
      distributorId
    },
    include: {
      items: true
    }
  });

  const demandMap: QuantityMap = {};

  for (const order of orders) {
    for (const item of order.items) {
      addQty(demandMap, item.productId, item.quantity);
    }
  }

  return demandMap;
}

async function backorderOrder(
  orderId: string,
  distributorId: string,
  shortages: StockShortage[]
) {
  const note = summarizeShortages(shortages);

  await prisma.order.updateMany({
    where: {
      id: orderId,
      distributorId
    },
    data: {
      status: "BACKORDERED",
      batchId: null,
      notes: note
    }
  });

  console.log("🧾 Order backordered:", {
    orderId,
    note
  });

  return {
    message: "Order moved to backorder due to stock shortage",
    backordered: true,
    batchId: null,
    shortages
  };
}

export const assignOrderToBatch = async (orderId: string) => {

  console.log("🚀 assignOrderToBatch called:", orderId);

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true
    }
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (!order.dispatchSlot) {
    throw new Error("Order has no dispatch slot");
  }

  const orderDemandMap = buildQuantityMap(order.items);
  const orderProductIds = Object.keys(orderDemandMap);

  const productNameMap = await getProductNameMap(
    order.distributorId,
    orderProductIds
  );

  const existingBatches = await prisma.dispatchBatch.findMany({
    where: {
      status: "PENDING",
      distributorId: order.distributorId
    },
    include: {
      orders: {
        select: {
          dispatchSlot: true
        }
      }
    }
  });

  let selectedBatch: any = null;

  const eligibleBatches = existingBatches
    .map(batch => {
      const sameSlot = batch.orders.every(
        (o: any) => o.dispatchSlot === order.dispatchSlot
      );

      return {
        batch,
        sameSlot,
        load: batch.orders.length
      };
    })
    .filter(b => b.sameSlot && b.load < MAX_ORDERS_PER_BATCH)
    .sort((a, b) => a.load - b.load);

  if (eligibleBatches.length > 0) {
    selectedBatch = eligibleBatches[0].batch;

    console.log("📦 Assigned to existing batch candidate:", {
      batchId: selectedBatch.id,
      currentLoad: eligibleBatches[0].load
    });
  }

  const projectedDemandMap: QuantityMap = { ...orderDemandMap };

  if (selectedBatch) {
    const batchDemandMap = await getBatchDemandMap(
      selectedBatch.id,
      order.distributorId
    );

    for (const [productId, qty] of Object.entries(batchDemandMap)) {
      addQty(projectedDemandMap, productId, qty);
    }
  }

  const projectedProductIds = Object.keys(projectedDemandMap);
  const availableStockMap = await getAvailableStockMap(
    order.distributorId,
    projectedProductIds
  );

  const shortages = calculateShortages(
    projectedDemandMap,
    availableStockMap,
    productNameMap
  );

  if (shortages.length > 0) {
    return backorderOrder(orderId, order.distributorId, shortages);
  }

  if (!selectedBatch) {
    selectedBatch = await prisma.dispatchBatch.create({
      data: {
        status: "PENDING",
        distributorId: order.distributorId
      }
    });

    console.log("🆕 New batch created:", selectedBatch.id);
  }

  const updateResult = await prisma.order.updateMany({
    where: {
      id: orderId,
      distributorId: order.distributorId
    },
    data: {
      batchId: selectedBatch.id,
      status: "MERGED"
    }
  });

  if (updateResult.count === 0) {
    throw new Error("Failed to assign order to batch");
  }

  const existingPicklist = await prisma.picklist.findFirst({
    where: {
      batchId: selectedBatch.id,
      distributorId: order.distributorId
    }
  });

  if (!existingPicklist) {
    await buildPicklist(selectedBatch.id);
  }

  return {
    message: "Order assigned via smart batching",
    batchId: selectedBatch.id,
    backordered: false
  };
};

/* ===============================
   MERGE ORDER ITEMS (UTILITY)
================================ */

export function mergeOrders(orders: any[]) {
  const merged: Record<string, number> = {};

  for (const order of orders) {
    for (const item of order.items) {
      const key = item.productId || item.name;

      if (!key) continue;

      if (!merged[key]) {
        merged[key] = 0;
      }

      merged[key] += item.quantity;
    }
  }

  return merged;
}