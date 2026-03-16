import axios from "axios";

const BASE = "http://localhost:5000";

const HEADERS = {
  headers: {
    "x-distributor-id": "test-distributor"
  }
};

async function testHealth() {
  try {
    const res = await axios.get<any>(`${BASE}/health`);
    console.log("✅ Health:", res.data);
  } catch {
    console.log("❌ Health endpoint failed");
  }
}

async function testDistributorOrders() {
  try {
    const res = await axios.get<any[]>(`${BASE}/api/orders`, HEADERS);
    console.log("✅ Distributor orders:", res.data.length);
  } catch (err: any) {
    console.log("❌ Distributor orders endpoint failed");
    console.log(err?.response?.data || err.message);
  }
}

async function testRetailerOrders() {
  try {
    const retailerId = "test-retailer";

    const res = await axios.get<any[]>(
      `${BASE}/api/orders/retailer/${retailerId}`,
      HEADERS
    );

    console.log("✅ Retailer orders:", res.data.length);
  } catch (err: any) {
    console.log("❌ Retailer orders endpoint failed");
    console.log(err?.response?.data || err.message);
  }
}

async function run() {
  console.log("\n🚀 Running Lantera API tests\n");

  await testHealth();
  await testDistributorOrders();
  await testRetailerOrders();

  console.log("\n✅ API test complete\n");
}

run();