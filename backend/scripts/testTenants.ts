import axios from "axios";

const BASE = "http://localhost:5000";

async function run() {

  console.log("\n🔐 Tenant Isolation Test\n");

  const d1 = await axios.get<any[]>(
    `${BASE}/api/orders`,
    { headers: { "x-distributor-id": "default-distributor-1" } }
  );

  const d2 = await axios.get<any[]>(
    `${BASE}/api/orders`,
    { headers: { "x-distributor-id": "another-distributor" } }
  );

  console.log("Distributor A orders:", d1.data.length);
  console.log("Distributor B orders:", d2.data.length);

  if (d2.data.length === 0) {
    console.log("✅ Tenant isolation verified");
  } else {
    console.log("❌ Tenant isolation FAILED");
    process.exit(1);
  }

}

run();