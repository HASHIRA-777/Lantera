#!/bin/bash

API="http://localhost:5000/api"
DIST="test-distributor"

echo "===================================="
echo "🚀 LANTERA FULL ERP PIPELINE TEST"
echo "===================================="

echo ""
echo "1️⃣ Creating Product..."

PRODUCT=$(curl -s -X POST $API/products \
-H "Content-Type: application/json" \
-H "x-distributor-id: $DIST" \
-d '{
"name":"Lantera Test Medicine",
"manufacturer":"Lantera Pharma",
"ptr":20,
"mrp":25
}')

echo $PRODUCT

PRODUCT_ID=$(echo $PRODUCT | jq -r '.id')

echo "Product ID: $PRODUCT_ID"

echo ""
echo "2️⃣ Creating Order..."

ORDER=$(curl -s -X POST $API/orders \
-H "Content-Type: application/json" \
-H "x-distributor-id: $DIST" \
-d "{
\"retailerId\":\"r1\",
\"dispatchSlot\":\"MORNING\",
\"items\":[
{
\"productId\":\"$PRODUCT_ID\",
\"quantity\":5
}
]
}")

echo $ORDER

ORDER_ID=$(echo $ORDER | jq -r '.id')

echo "Order ID: $ORDER_ID"

echo ""
echo "3️⃣ Approving Order..."

curl -s -X PATCH $API/orders/$ORDER_ID/status \
-H "Content-Type: application/json" \
-H "x-distributor-id: $DIST" \
-d '{"status":"APPROVED"}'

echo ""

echo ""
echo "4️⃣ Creating Batch..."

BATCH=$(curl -s -X POST $API/batch/create \
-H "Content-Type: application/json" \
-H "x-distributor-id: $DIST" \
-d "{
\"orderIds\":[\"$ORDER_ID\"]
}")

echo $BATCH

BATCH_ID=$(echo $BATCH | jq -r '.batchId')

echo "Batch ID: $BATCH_ID"

echo ""
echo "5️⃣ Adding Inventory..."

curl -s -X POST $API/inventory/batches \
-H "Content-Type: application/json" \
-H "x-distributor-id: $DIST" \
-d "{
\"productId\":\"$PRODUCT_ID\",
\"batchNo\":\"TEST-BATCH-001\",
\"expiryDate\":\"2027-12-01\",
\"quantity\":100
}"

echo ""

echo ""
echo "6️⃣ Generating Invoice..."

INVOICE=$(curl -s -X POST $API/invoice/generate \
-H "Content-Type: application/json" \
-H "x-distributor-id: $DIST" \
-d "{
\"batchId\":\"$BATCH_ID\"
}")

echo $INVOICE

INVOICE_ID=$(echo $INVOICE | jq -r '.id')

echo "Invoice ID: $INVOICE_ID"

echo ""
echo "7️⃣ Recording Payment..."

curl -s -X POST $API/invoice/pay \
-H "Content-Type: application/json" \
-H "x-distributor-id: $DIST" \
-d "{
\"invoiceId\":\"$INVOICE_ID\",
\"amount\":100,
\"mode\":\"CASH\"
}"

echo ""

echo ""
echo "8️⃣ Creating Sales Return..."

curl -s -X POST $API/returns/create \
-H "Content-Type: application/json" \
-H "x-distributor-id: $DIST" \
-d "{
\"invoiceId\":\"$INVOICE_ID\",
\"items\":[
{
\"productId\":\"$PRODUCT_ID\",
\"batchId\":\"TEST-BATCH-001\",
\"quantity\":1,
\"rate\":20
}
]
}"

echo ""

echo ""
echo "===================================="
echo "✅ ERP PIPELINE TEST COMPLETE"
echo "===================================="