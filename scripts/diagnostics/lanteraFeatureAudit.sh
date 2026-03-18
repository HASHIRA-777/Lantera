#!/bin/bash

echo ""
echo "===================================="
echo "🔎 LANTERA FEATURE AUDIT"
echo "===================================="
echo ""

BASE="src/modules"

# -----------------------------
echo "1️⃣ Module Presence"
echo "-----------------------------"

modules=("orders" "products" "inventory" "warehouse" "finance" "retailers" "auth" "whatsapp" "batching")

for m in "${modules[@]}"
do
    if [ -d "$BASE/$m" ]; then
        echo "✅ $m module exists"
    else
        echo "❌ $m module missing"
    fi
done

echo ""

# -----------------------------
echo "2️⃣ Order System"
echo "-----------------------------"

grep -r "createOrder" src/modules/orders >/dev/null && echo "✅ createOrder implemented" || echo "❌ createOrder missing"

grep -r "updateOrderStatus" src/modules/orders >/dev/null && echo "✅ updateOrderStatus implemented" || echo "❌ order status update missing"

grep -r "manual" src/modules/orders >/dev/null && echo "✅ manual order support detected" || echo "⚠️ manual order not found"

echo ""

# -----------------------------
echo "3️⃣ Warehouse System"
echo "-----------------------------"

grep -r "picklist" src/modules/warehouse >/dev/null && echo "✅ picklist system detected" || echo "❌ picklist missing"

grep -r "buildPicklist" src/modules >/dev/null && echo "✅ FEFO picklist generator found" || echo "❌ FEFO allocation missing"

grep -r "ProductBatch" src >/dev/null && echo "✅ product batch inventory found" || echo "❌ batch inventory missing"

echo ""

# -----------------------------
echo "4️⃣ Dispatch Batching"
echo "-----------------------------"

grep -r "DispatchBatch" src >/dev/null && echo "✅ dispatch batching model exists" || echo "❌ dispatch batching missing"

grep -r "createBatch" src/modules >/dev/null && echo "✅ batch creation controller found" || echo "❌ batch controller missing"

echo ""

# -----------------------------
echo "5️⃣ Finance System"
echo "-----------------------------"

grep -r "LedgerEntry" src >/dev/null && echo "✅ ledger system exists" || echo "❌ ledger system missing"

grep -r "creditLimit" src >/dev/null && echo "✅ credit limit logic exists" || echo "❌ credit limit logic missing"

echo ""

# -----------------------------
echo "6️⃣ Multi-Tenant SaaS"
echo "-----------------------------"

grep -r "x-distributor-id" src >/dev/null && echo "✅ tenant header middleware found" || echo "❌ tenant isolation missing"

grep -r "tenant.middleware" src >/dev/null && echo "✅ tenant middleware exists" || echo "❌ tenant middleware missing"

echo ""

# -----------------------------
echo "7️⃣ WhatsApp Ordering"
echo "-----------------------------"

grep -r "whatsapp" src/modules >/dev/null && echo "✅ whatsapp module exists" || echo "❌ whatsapp module missing"

grep -r "parse" src/modules/whatsapp >/dev/null && echo "✅ order parser detected" || echo "⚠️ parser not detected"

echo ""

# -----------------------------
echo "8️⃣ Invoice Capability"
echo "-----------------------------"

grep -r "invoiceNumber" src >/dev/null && echo "⚠️ invoice fields detected" || echo "❌ invoice system missing"

grep -r "generateInvoice" src >/dev/null && echo "✅ invoice generator found" || echo "❌ invoice generation missing"

echo ""

# -----------------------------
echo "9️⃣ Warehouse Execution"
echo "-----------------------------"

grep -r "pickedQty" src >/dev/null && echo "✅ picking fields exist" || echo "❌ picking system missing"

grep -r "pick" src/modules/warehouse >/dev/null && echo "⚠️ picking logic present" || echo "❌ pick execution missing"

echo ""

# -----------------------------
echo "🔟 Script Infrastructure"
echo "-----------------------------"

COUNT=$(ls scripts | wc -l)

echo "Scripts detected: $COUNT"

if [ "$COUNT" -gt 10 ]; then
    echo "✅ diagnostic infrastructure strong"
else
    echo "⚠️ few scripts found"
fi

echo ""

echo "===================================="
echo "🏁 FEATURE AUDIT COMPLETE"
echo "===================================="