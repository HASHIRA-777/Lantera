import { prisma } from "../../core/db/prisma";
import { assignOrderToBatch } from "../batching/batch.service";

export const retryBackordersForProduct = async (
  productId: string,
  distributorId: string
) => {

  console.log("🔁 Checking backorders for product:", productId);

  const backorders = await prisma.order.findMany({
    where: {
      distributorId,
      status: "BACKORDER",
      items: {
        some: {
          productId
        }
      }
    },
    include: {
      items: true
    },
    orderBy: {
      createdAt: "asc" // FIFO (important)
    }
  });

  for (const order of backorders) {

    let canFulfill = true;

    for (const item of order.items) {

      const stock = await prisma.productBatch.aggregate({
        where: {
          productId: item.productId,
          distributorId,
          quantity: { gt: 0 }
        },
        _sum: {
          quantity: true
        }
      });

      const available = stock._sum.quantity || 0;

      if (available < item.quantity) {
        canFulfill = false;
        break;
      }
    }

    if (!canFulfill) continue;

    // ✅ Restore order
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: "ORDER_PLACED"
      }
    });

    // ✅ Send to batching again
    await assignOrderToBatch(order.id);

    console.log("✅ Backorder restored:", order.id);
  }

};