import axios from "axios";

const BASE = "http://localhost:5000";

async function run() {
  console.log("\n==============================");
  console.log("LANTERA WAREHOUSE SIMULATION");
  console.log("==============================\n");

  try {

    console.log("1️⃣ Fetching batches");

    const batches: any = await axios.get(`${BASE}/api/batch`);
    const batch = batches.data[0];

    if (!batch) {
      console.log("No batch found");
      return;
    }

    console.log("Batch ID:", batch.id);

    console.log("\n2️⃣ Generating picklist");

    const picklist: any = await axios.post(
      `${BASE}/api/picklist/generate/${batch.id}`
    );

    console.log("Picklist items:", picklist.data.length);

    console.log("\n3️⃣ Picklist data\n");

    console.log(JSON.stringify(picklist.data, null, 2));

    console.log("\nSimulation complete\n");

  } catch (err: any) {

    console.error("\nSimulation error:");
    console.error(err.response?.data || err.message);

  }
}

run();
