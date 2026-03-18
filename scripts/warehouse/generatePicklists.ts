import { PrismaClient } from "@prisma/client";
import fetch from "node-fetch";

const prisma = new PrismaClient();

async function main() {

  const batches = await prisma.dispatchBatch.findMany();

  for (const batch of batches) {

    console.log("Generating picklist for batch:", batch.id);

    const res = await fetch(
      `http://localhost:5000/api/picklist/generate/${batch.id}`,
      { method: "POST" }
    );

    const data = await res.json();

    console.log(data);

  }

}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    });