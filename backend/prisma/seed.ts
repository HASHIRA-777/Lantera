import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {

  // PRODUCTS
  await prisma.product.createMany({
    data: [
      {
        id: "p1",
        name: "Dolo 650 Tablet",
        manufacturer: "Micro Labs",
        ptr: 25.5,
        stock: "500"
      },
      {
        id: "p2",
        name: "Crocin Advance",
        manufacturer: "GSK",
        ptr: 14.2,
        stock: "300"
      },
      {
        id: "p3",
        name: "Azithral 500",
        manufacturer: "Alembic",
        ptr: 110,
        stock: "200"
      }
    ]
  });

  // RETAILER
  const retailer = await prisma.retailer.upsert({
    where: { id: "r1" },
    update: {},
    create: {
      id: "r1",
      name: "Wellmed",
      phone: "9372837269",
      creditLimit: 100000,
      outstanding: 65000
    }
  });

  // BATCH
  const batch = await prisma.dispatchBatch.create({
    data: {
      id: "batch_1"
    }
  });

  // ORDER
  const order = await prisma.order.create({
    data: {
      id: "o1",
      retailerId: retailer.id,
      batchId: batch.id,
      status: "pending",
      paymentStatus: "pay_later",
      totalValue: 654.0,
      dispatchSlot: "morning"
    }
  });

  // ORDER ITEMS
  await prisma.orderItem.createMany({
    data: [
      {
        orderId: order.id,
        productId: "p1",
        quantity: 20,
        price: 25.5
      },
      {
        orderId: order.id,
        productId: "p2",
        quantity: 10,
        price: 14.2
      }
    ]
  });

  console.log("Seed completed successfully");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });