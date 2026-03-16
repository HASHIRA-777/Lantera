#!/bin/bash

BASE="http://localhost:5000"
HEADER="-H x-distributor-id:test-distributor"

echo ""
echo "===================================="
echo "🚀 LANTERA FULL ERP PIPELINE TEST"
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

PRODUCT_ID=$(echo $PRODUCT | jq -r '.id')

if [ "$PRODUCT_ID" = "null" ] || [ -z "$PRODUCT_ID" ]; then
  echo "❌ Product creation failed"
  exit 1
fi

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

ORDER_ID=$(echo $ORDER | jq -r '.id')

if [ "$ORDER_ID" = "null" ] || [ -z "$ORDER_ID" ]; then
  echo "❌ Order creation failed"
  exit 1
fi

echo "Order ID: $ORDER_ID"
echo ""

# -------------------------
# 3 APPROVE ORDER
# -------------------------

echo "3️⃣ Approving Order..."

APPROVAL=$(curl -s -X PATCH $BASE/api/orders/$ORDER_ID/status \
$HEADER \
-H "Content-Type: application/json" \
-d '{
"status":"APPROVED"
}')

echo $APPROVAL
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

BATCH_ID=$(echo $BATCH | jq -r '.batchId')

if [ "$BATCH_ID" = "null" ] || [ -z "$BATCH_ID" ]; then
  echo "❌ Batch creation failed"
  exit 1
fi

echo "Batch ID: $BATCH_ID"
echo ""

# -------------------------
# 5 ADD INVENTORY
# -------------------------

echo "5️⃣ Adding Inventory..."

INVENTORY=$(curl -s -X POST $BASE/api/inventory/batches \
$HEADER \
-H "Content-Type: application/json" \
-d "{
\"productId\":\"$PRODUCT_ID\",
\"batchNo\":\"TEST-BATCH-001\",
\"expiryDate\":\"2027-12-01\",
\"quantity\":100
}")

echo $INVENTORY
echo ""

# -------------------------
# 6 GENERATE PICKLIST
# -------------------------

echo "6️⃣ Generating Picklist..."

PICKLIST=$(curl -s -X POST $BASE/api/picklist/generate/$BATCH_ID \
$HEADER)

echo $PICKLIST
echo ""

echo "===================================="
echo "✅ ERP PIPELINE TEST COMPLETE"
echo "===================================="