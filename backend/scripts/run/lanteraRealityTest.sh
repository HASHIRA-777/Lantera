#!/bin/bash

BASE="http://localhost:5000"
HEADER="-H x-distributor-id:test-distributor"

echo ""
echo "===================================="
echo "🧪 LANTERA REALITY TEST SUITE"
echo "===================================="
echo ""

# ------------------------------------
echo "1️⃣ Health Check"
echo "------------------------------------"

curl -s $BASE/health
echo ""
echo ""

# ------------------------------------
echo "2️⃣ Create Product"
echo "------------------------------------"

PRODUCT=$(curl -s -X POST $BASE/api/products \
$HEADER \
-H "Content-Type: application/json" \
-d '{
"name":"Reality Test Tablet",
"manufacturer":"Lantera Pharma",
"ptr":15,
"mrp":20
}')

PRODUCT_ID=$(echo $PRODUCT | grep -o '"id":"[^"]*"' | cut -d'"' -f4)

echo "Product ID: $PRODUCT_ID"
echo ""

# ------------------------------------
echo "3️⃣ Create Order"
echo "------------------------------------"

ORDER=$(curl -s -X POST $BASE/api/orders \
$HEADER \
-H "Content-Type: application/json" \
-d "{
\"retailerId\":\"r1\",
\"dispatchSlot\":\"MANUAL\",
\"items\":[
{
\"productId\":\"$PRODUCT_ID\",
\"quantity\":5
}
]
}")

ORDER_ID=$(echo $ORDER | grep -o '"id":"[^"]*"' | cut -d'"' -f4)

echo "Order ID: $ORDER_ID"
echo ""

# ------------------------------------
echo "4️⃣ Create Batch"
echo "------------------------------------"

BATCH=$(curl -s -X POST $BASE/api/batch \
$HEADER \
-H "Content-Type: application/json" \
-d "{
\"orderIds\":[\"$ORDER_ID\"]
}")

BATCH_ID=$(echo $BATCH | grep -o '"batchId":"[^"]*"' | cut -d'"' -f4)

echo "Batch ID: $BATCH_ID"
echo ""

# ------------------------------------
echo "5️⃣ Add Inventory Batch"
echo "------------------------------------"

curl -s -X POST $BASE/api/inventory/batch \
$HEADER \
-H "Content-Type: application/json" \
-d "{
\"productId\":\"$PRODUCT_ID\",
\"batchNo\":\"REALITY-001\",
\"quantity\":100,
\"expiryDate\":\"2026-12-01\"
}"

echo ""
echo ""

# ------------------------------------
echo "6️⃣ Generate Picklist"
echo "------------------------------------"

curl -s -X POST $BASE/api/picklist/generate/$BATCH_ID \
$HEADER

echo ""
echo ""

# ------------------------------------
echo "7️⃣ Check Distributor Orders"
echo "------------------------------------"

curl -s $BASE/api/orders \
$HEADER

echo ""
echo ""

# ------------------------------------
echo "8️⃣ Check Warehouse Batches"
echo "------------------------------------"

curl -s $BASE/api/batch \
$HEADER

echo ""
echo ""

echo "===================================="
echo "✅ REALITY TEST COMPLETE"
echo "===================================="
echo ""