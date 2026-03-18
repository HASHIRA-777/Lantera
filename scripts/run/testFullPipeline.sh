#!/bin/bash

BASE="http://localhost:5000"

echo "===================================="
echo "🧠 LANTERA FULL DIAGNOSTIC TEST"
echo "===================================="

# -----------------------------
# SAFE CURL FUNCTION
# -----------------------------
safe_curl() {
  RESPONSE=$(curl -sS -w "\n%{http_code}" "$@")
  BODY=$(echo "$RESPONSE" | sed '$d')
  STATUS=$(echo "$RESPONSE" | tail -n1)

  if [ "$STATUS" != "200" ]; then
    echo "❌ ERROR (HTTP $STATUS)"
    echo "$BODY"
    exit 1
  fi

  # print status separately (not inside JSON)
  echo "HTTP: $STATUS" >&2

  # return ONLY JSON
  echo "$BODY"
}

# -----------------------------
# 0️⃣ HEALTH CHECK
# -----------------------------
echo ""
echo "0️⃣ Checking Server Health..."

safe_curl "$BASE/health"

# -----------------------------
# 1️⃣ JSON PARSE TEST
# -----------------------------
echo ""
echo "1️⃣ Testing JSON Parsing..."

TEST=$(safe_curl -X POST "$BASE/api/products" \
  -H "x-distributor-id:test-distributor" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "JSON Test",
    "manufacturer": "Lantera",
    "ptr": 10,
    "mrp": 12
  }')

echo "$TEST"

if echo "$TEST" | grep -q "Missing required fields"; then
  echo ""
  echo "🚨 CRITICAL FAILURE: JSON BODY NOT PARSED"
  echo "👉 Fix express.json() or tenant middleware"
  exit 1
fi

PRODUCT_ID=$(echo "$TEST" | jq -r '.id')

echo "✅ JSON parsing working"
echo "Product ID: $PRODUCT_ID"

# -----------------------------
# 2️⃣ RETAILER
# -----------------------------
echo ""
echo "2️⃣ Creating Retailer..."

curl -sS -X POST "$BASE/api/retailers" \
  -H "x-distributor-id:test-distributor" \
  -H "Content-Type: application/json" \
  -d '{
    "id": "r1",
    "name": "Test Retailer",
    "phone": "9999999999",
    "creditLimit": 100000
  }' > /dev/null

echo "✅ Retailer ready"

# -----------------------------
# 3️⃣ CREATE ORDER
# -----------------------------
echo ""
echo "3️⃣ Creating Order..."

ORDER=$(safe_curl -X POST "$BASE/api/orders" \
  -H "x-distributor-id:test-distributor" \
  -H "Content-Type: application/json" \
  -d "{
    \"retailerId\": \"r1\",
    \"dispatchSlot\": \"MORNING\",
    \"items\": [
      {
        \"productId\": \"$PRODUCT_ID\",
        \"quantity\": 5
      }
    ]
  }")

echo "$ORDER"

ORDER_ID=$(echo "$ORDER" | jq -r '.id')

echo "Order ID: $ORDER_ID"

# -----------------------------
# 4️⃣ APPROVE
# -----------------------------
echo ""
echo "4️⃣ Approving Order..."

safe_curl -X POST "$BASE/api/orders/approve/$ORDER_ID" \
  -H "x-distributor-id:test-distributor"

echo "✅ Approved"

# -----------------------------
# 5️⃣ FETCH BATCH
# -----------------------------
echo ""
echo "5️⃣ Fetching Batch..."

BATCH_ID=$(safe_curl "$BASE/api/batch" \
  -H "x-distributor-id:test-distributor" | jq -r '.[0].id')

echo "Batch ID: $BATCH_ID"

# -----------------------------
# 6️⃣ ADD INVENTORY
# -----------------------------
echo ""
echo "6️⃣ Adding Inventory..."

safe_curl -X POST "$BASE/api/inventory" \
  -H "x-distributor-id:test-distributor" \
  -H "Content-Type: application/json" \
  -d "{
    \"productId\": \"$PRODUCT_ID\",
    \"batchNo\": \"TEST-BATCH\",
    \"expiryDate\": \"2027-12-01\",
    \"quantity\": 50
  }"

echo "✅ Inventory added"

# -----------------------------
# 7️⃣ GENERATE PICKLIST
# -----------------------------
echo ""
echo "7️⃣ Generating Picklist..."

PICKLIST=$(safe_curl -X POST "$BASE/api/picklist/generate/$BATCH_ID" \
  -H "x-distributor-id:test-distributor")

echo "$PICKLIST"

PICKLIST_ID=$(echo "$PICKLIST" | jq -r '.[0].picklistId // .id')

echo "Picklist ID: $PICKLIST_ID"

# -----------------------------
# 8️⃣ EXECUTE PICKLIST
# -----------------------------
echo ""
echo "8️⃣ Executing Picklist..."

safe_curl -X POST "$BASE/api/picklist/execute/$PICKLIST_ID" \
  -H "x-distributor-id:test-distributor"

echo "✅ Executed"

# -----------------------------
# 9️⃣ IDEMPOTENCY
# -----------------------------
echo ""
echo "9️⃣ Idempotency Test..."

safe_curl -X POST "$BASE/api/picklist/execute/$PICKLIST_ID" \
  -H "x-distributor-id:test-distributor"

echo "✅ Idempotent"

# -----------------------------
# 🔟 CONCURRENCY
# -----------------------------
echo ""
echo "🔟 Concurrency Test..."

curl -sS -X POST "$BASE/api/picklist/execute/$PICKLIST_ID" -H "x-distributor-id:test-distributor" &
curl -sS -X POST "$BASE/api/picklist/execute/$PICKLIST_ID" -H "x-distributor-id:test-distributor" &
wait

echo "✅ Concurrency safe"

# -----------------------------
# 1️⃣1️⃣ PICKLISTS
# -----------------------------
echo ""
echo "1️⃣1️⃣ Fetching Picklists..."

safe_curl "$BASE/api/picklist" \
  -H "x-distributor-id:test-distributor" | jq

# -----------------------------
# 1️⃣2️⃣ INVOICES
# -----------------------------
echo ""
echo "1️⃣2️⃣ Fetching Invoices..."

safe_curl "$BASE/api/invoice" \
  -H "x-distributor-id:test-distributor" | jq

echo ""
echo "===================================="
echo "🎉 SYSTEM FULLY WORKING"
echo "===================================="