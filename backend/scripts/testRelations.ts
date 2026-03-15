import { prisma } from "../src/core/db/prisma";

async function run() {

  console.log("\n🧠 Relation Integrity\n");

  const orders = await prisma.order.findMany({
    include: {
      retailer: true,
      distributor: true,
      items: true
    }
  });

  console.log("Orders:", orders.length);

  console.log("Sample:", orders[0]);

}

run();