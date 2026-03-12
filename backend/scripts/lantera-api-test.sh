#!/bin/bash

BASE="http://localhost:5000"

echo ""
echo "=============================="
echo " LANTERA API TEST"
echo "=============================="
echo ""

echo "1️⃣ Health check"
curl -s $BASE/health | jq
echo ""

echo "2️⃣ Login"
LOGIN_RESPONSE=$(curl -s -X POST $BASE/api/auth/login \
-H "Content-Type: application/json" \
-d '{
  "phone": "9999999999",
  "password": "password"
}')

echo $LOGIN_RESPONSE | jq

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token')

if [ "$TOKEN" == "null" ]; then
  echo "❌ Login failed"
  exit 1
fi

echo ""
echo "Token acquired"
echo ""

echo "3️⃣ Distributor Queue"
curl -s $BASE/api/distributor/queue \
-H "Authorization: Bearer $TOKEN" | jq
echo ""

echo "4️⃣ Orders"
curl -s $BASE/api/orders \
-H "Authorization: Bearer $TOKEN" | jq
echo ""

echo "5️⃣ Products"
curl -s $BASE/api/products \
-H "Authorization: Bearer $TOKEN" | jq
echo ""

echo "6️⃣ Batch List"
curl -s $BASE/api/batch \
-H "Authorization: Bearer $TOKEN" | jq
echo ""

echo "7️⃣ Picklist"
curl -s $BASE/api/picklist \
-H "Authorization: Bearer $TOKEN" | jq
echo ""

echo "=============================="
echo " API TEST COMPLETE"
echo "=============================="