#!/bin/bash

BASE="http://localhost:5000"

echo ""
echo "================================"
echo " LANTERA DISTRIBUTION SIMULATOR"
echo "================================"
echo ""

echo "🔐 Logging in..."

LOGIN=$(curl -s -X POST $BASE/api/auth/login \
-H "Content-Type: application/json" \
-d '{
  "phone": "9999999999",
  "password": "password"
}')

TOKEN=$(echo $LOGIN | jq -r '.token')

if [ "$TOKEN" == "null" ]; then
  echo "Login failed"
  exit 1
fi

echo "Token acquired"
echo ""

echo "📦 Creating orders..."

for i in {1..10}
do
curl -s -X POST $BASE/api/orders \
-H "Authorization: Bearer $TOKEN" \
-H "Content-Type: application/json" \
-d '{
  "retailerId": "r1",
  "dispatchSlot": "morning",
  "paymentMethod": "PAY_LATER",
  "items": [
    {
      "product": {
        "id": "4b250687-6121-433f-bc2f-d9b1a5a75522",
        "ptr": 25.5
      },
      "qty": 5
    }
  ]
}' > /dev/null
done

echo "10 orders created"
echo ""

echo "📊 Distributor queue"

curl -s $BASE/api/distributor/queue \
-H "Authorization: Bearer $TOKEN" | jq

echo ""

echo "📦 Fetching batches"

curl -s $BASE/api/batch \
-H "Authorization: Bearer $TOKEN" | jq

echo ""

echo "📋 Picklist"

curl -s $BASE/api/picklist \
-H "Authorization: Bearer $TOKEN" | jq

echo ""

echo "================================"
echo " SIMULATION COMPLETE"
echo "================================"