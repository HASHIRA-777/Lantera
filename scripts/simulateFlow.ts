import axios from "axios";

const BASE = "http://localhost:5000";

const HEADERS = {
  headers: {
    "x-distributor-id": "default-distributor-1"
  }
};

async function run() {

  console.log("\n🚀 Lantera Flow Simulation\n");

  /* -------------------------
     Fetch seed data
  --------------------------*/

  const retailerRes = await axios.get<any>(
    `${BASE}/api/debug/retailer`,
    HEADERS
  );

  const productRes = await axios.get<any>(
    `${BASE}/api/debug/products`,
    HEADERS
  );

  const retailerId = retailerRes.data.id;
  const p1 = productRes.data[0];
  const p2 = productRes.data[1];

  console.log("Using retailer:", retailerId);
  console.log("Products:", p1.id, p2.id);

  /* -------------------------
     Create Order
  --------------------------*/

  const orderRes = await axios.post<any>(
    `${BASE}/api/orders`,
    {
      retailerId,
      dispatchSlot: "MORNING",
      paymentMethod: "PAY_LATER",
      items: [
        {
          product: p1,
          qty: 5
        },
        {
          product: p2,
          qty: 3
        }
      ]
    },
    HEADERS
  );

  const orderId = orderRes.data.id;

  console.log("✅ Order created:", orderId);

  /* -------------------------
     Create Batch
  --------------------------*/

  const batchRes = await axios.post<any>(
    `${BASE}/api/batch`,
    {
      orderIds: [orderId]
    },
    HEADERS
  );

  const batchId = batchRes.data.batchId;

  console.log("✅ Batch created:", batchId);

}
run();