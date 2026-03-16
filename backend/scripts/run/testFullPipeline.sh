#!/bin/bash

BASE="http://localhost:5000"
HEADER="-H x-distributor-id:test-distributor"

echo ""
echo "===================================="
echo "🚀 LANTERA FULL PIPELINE TEST"
echo "===================================="
echo ""

# -------------------------
# 1 CREATE PRODUCT
# -------------------------

echo "1️⃣ Creating Product..."

PRODUCT=$(curl -s -X POST $BASE/api/products \
$HEADER \
-H "Content-Type: application/json" \
-d '{
"name":"Lantera Test Medicine",
"manufacturer":"Lantera Pharma",
"ptr":20,
"mrp":25
}')

echo $PRODUCT

PRODUCT_ID=$(echo $PRODUCT | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

echo "Product ID: $PRODUCT_ID"
echo ""

# -------------------------
# 2 CREATE ORDER
# -------------------------

echo "2️⃣ Creating Order..."

ORDER=$(curl -s -X POST $BASE/api/orders \
$HEADER \
-H "Content-Type: application/json" \
-d "{
\"retailerId\":\"r1\",
\"dispatchSlot\":\"MORNING\",
\"paymentMethod\":\"PAY_LATER\",
\"items\":[
{
\"productId\":\"$PRODUCT_ID\",
\"quantity\":5
}
]
}")

echo $ORDER

ORDER_ID=$(echo $ORDER | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

echo "Order ID: $ORDER_ID"
echo ""

# -------------------------
# 3 APPROVE ORDER
# -------------------------

echo "3️⃣ Approving Order..."

curl -s -X PATCH $BASE/api/orders/$ORDER_ID/status \
$HEADER \
-H "Content-Type: application/json" \
-d '{
"status":"APPROVED"
}'

echo ""
echo ""

# -------------------------
# 4 CREATE BATCH
# -------------------------

echo "4️⃣ Creating Batch..."

BATCH=$(curl -s -X POST $BASE/api/batch \
$HEADER \
-H "Content-Type: application/json" \
-d "{
\"orderIds\":[\"$ORDER_ID\"]
}")

echo $BATCH

BATCH_ID=$(echo $BATCH | grep -o '"batchId":"[^"]*"' | cut -d'"' -f4)

echo "Batch ID: $BATCH_ID"
echo ""

# -------------------------
# 5 ADD INVENTORY
# -------------------------

echo "5️⃣ Adding Inventory..."

curl -s -X POST $BASE/api/inventory/batches \
$HEADER \
-H "Content-Type: application/json" \
-d "{
\"productId\":\"$PRODUCT_ID\",
\"batchNo\":\"TEST-BATCH-001\",
\"expiryDate\":\"2026-12-01\",
\"quantity\":100
}"

echo ""
echo ""

# -------------------------
# 6 GENERATE PICKLIST
# -------------------------

echo "6️⃣ Generating Picklist..."

curl -s -X POST $BASE/api/picklist/generate/$BATCH_ID \
$HEADER

echo ""
echo ""
echo "===================================="
echo "✅ PIPELINE TEST COMPLETE"
echo "===================================="