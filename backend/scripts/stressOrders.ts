import axios from "axios";

const BASE = "http://localhost:5000";

async function run() {

  console.log("\n⚡ Stress Test\n");

  for (let i = 0; i < 50; i++) {

    await axios.post(`${BASE}/api/orders`, {
      retailerId: "r1",
      dispatchSlot: "MORNING",
      paymentMethod: "PAY_LATER",
      items: [
        {
          product: { id: "p1", ptr: 25 },
          qty: 2
        }
      ]
    }, {
      headers: { "x-distributor-id": "test-distributor" }
    });

  }

  console.log("✅ 50 orders created");

}

run();