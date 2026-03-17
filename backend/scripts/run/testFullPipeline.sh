#!/bin/bash

BASE="http://localhost:5000"
HEADER="-H x-distributor-id:test-distributor"

echo "🚀 DEBUG PIPELINE"

echo "1 PRODUCT"
PRODUCT=$(curl -sS $HEADER -H "Content-Type: application/json" \
-X POST $BASE/api/products \
-d '{"name":"Test","manufacturer":"Lantera","ptr":20,"mrp":25}')
echo $PRODUCT
PRODUCT_ID=$(echo $PRODUCT | jq -r '.id')

echo "2 ORDER"
ORDER=$(curl -sS $HEADER -H "Content-Type: application/json" \
-X POST $BASE/api/orders \
-d "{
\"retailerId\":\"r1\",
\"dispatchSlot\":\"MORNING\",
\"items\":[{\"productId\":\"$PRODUCT_ID\",\"quantity\":5}]
}")
echo $ORDER
ORDER_ID=$(echo $ORDER | jq -r '.id')

echo "3 APPROVE"
curl -sS -X PATCH $BASE/api/orders/$ORDER_ID/status \
$HEADER -H "Content-Type: application/json" \
-d '{"status":"APPROVED"}'

echo "4 BATCH"
BATCH=$(curl -sS $HEADER -H "Content-Type: application/json" \
-X POST $BASE/api/batch \
-d "{\"orderIds\":[\"$ORDER_ID\"]}")
echo $BATCH
BATCH_ID=$(echo $BATCH | jq -r '.batchId')

echo "5 INVENTORY"
INV=$(curl -sS $HEADER -H "Content-Type: application/json" \
-X POST $BASE/api/inventory/batches \
-d "{
\"productId\":\"$PRODUCT_ID\",
\"batchNo\":\"B1\",
\"expiryDate\":\"2027-12-01\",
\"quantity\":100
}")
echo $INV

echo "6 PICKLIST"
PICKLIST=$(curl -sS -X POST $BASE/api/picklist/generate/$BATCH_ID $HEADER)
echo $PICKLIST
PICKLIST_ID=$(echo $PICKLIST | jq -r '.[0].picklistId')

echo "7️⃣ Executing Picklist..."

EXECUTE=$(curl -s -X POST $BASE/api/picklist/execute/$PICKLIST_ID \
$HEADER)

echo $EXECUTE
echo ""

echo "8 INVOICE"
INVOICE=$(curl -sS $BASE/api/invoice)
echo $INVOICE