import axios from "axios";

const BASE = "http://localhost:5000";

const HEADERS = {
  headers: {
    "x-distributor-id": "default-distributor-1"
  }
};

async function run() {

  console.log("\n🔐 Testing Tenant Isolation\n");

  const retailer: any = await axios.get(
    `${BASE}/api/debug/retailer`,
    HEADERS
  );

  const products: any = await axios.get(
    `${BASE}/api/debug/products`,
    HEADERS
  );

  const retailerId = retailer.data.id;

  const p1 = products.data[0];
  const p2 = products.data[1];

  console.log("Retailer:", retailerId);
  console.log("Products:", p1.id, p2.id);

  const order: any = await axios.post(
    `${BASE}/api/orders`,
    {
      retailerId,
      dispatchSlot: "MORNING",
      paymentMethod: "PAY_LATER",
      items: [
        { product: p1, qty: 2 },
        { product: p2, qty: 1 }
      ]
    },
    HEADERS
  );

  console.log("✅ Order created:", order.data.id);

  const orders: any = await axios.get(
    `${BASE}/api/orders`,
    HEADERS
  );

  console.log("Orders visible to distributor:", orders.data.length);

}

run();