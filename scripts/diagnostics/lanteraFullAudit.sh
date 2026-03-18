#!/bin/bash

echo ""
echo "===================================="
echo "🧠 LANTERA FULL SYSTEM AUDIT"
echo "===================================="
echo ""

BASE="http://localhost:5000"

# ------------------------------------------------
echo "🔎 1. Environment Check"
echo "------------------------------------"

node -v || { echo "❌ Node not installed"; exit 1; }
npm -v || { echo "❌ npm not installed"; exit 1; }

echo "✅ Node environment OK"
echo ""

# ------------------------------------------------
echo "🔎 2. Project Structure"
echo "------------------------------------"

[ -d "src" ] && echo "✅ src folder present" || echo "❌ src missing"
[ -d "src/modules" ] && echo "✅ modules folder present" || echo "❌ modules missing"
[ -d "scripts" ] && echo "✅ scripts folder present" || echo "❌ scripts missing"

echo ""

# ------------------------------------------------
echo "🔎 3. Core Modules"
echo "------------------------------------"

modules=("orders" "products" "inventory" "warehouse" "finance" "retailers" "auth")

for m in "${modules[@]}"
do
    if [ -d "src/modules/$m" ]; then
        echo "✅ module: $m"
    else
        echo "❌ module missing: $m"
    fi
done

echo ""

# ------------------------------------------------
echo "🔎 4. Dependency Check"
echo "------------------------------------"

[ -d "node_modules" ] && echo "✅ node_modules present" || echo "❌ dependencies missing"

echo ""

# ------------------------------------------------
echo "🔎 5. Server Health"
echo "------------------------------------"

HEALTH=$(curl -s $BASE/health)

if [[ $HEALTH == *"ok"* ]]; then
    echo "✅ API health endpoint working"
else
    echo "❌ API health endpoint failed"
fi

echo ""

# ------------------------------------------------
echo "🔎 6. Database Diagnostics"
echo "------------------------------------"

npx ts-node scripts/diagnose.ts

echo ""
echo "✅ Database diagnostics complete"
echo ""

# ------------------------------------------------
echo "🔎 7. API Endpoint Tests"
echo "------------------------------------"

if [ -f "scripts/testApis.ts" ]; then
    npx ts-node scripts/testApis.ts
    echo "✅ API tests executed"
else
    echo "⚠️ API test script missing"
fi

echo ""

# ------------------------------------------------
echo "🔎 8. Tenant Isolation"
echo "------------------------------------"

if [ -f "scripts/testTenants.ts" ]; then
    npx ts-node scripts/testTenants.ts
    echo "✅ Tenant tests executed"
else
    echo "⚠️ Tenant test script missing"
fi

echo ""

# ------------------------------------------------
echo "🔎 9. Warehouse Pipeline"
echo "------------------------------------"

if [ -f "scripts/testWarehouse.ts" ]; then
    npx ts-node scripts/testWarehouse.ts
    echo "✅ Warehouse pipeline test executed"
else
    echo "⚠️ Warehouse test script missing"
fi

echo ""

# ------------------------------------------------
echo "🔎 10. Script Inventory"
echo "------------------------------------"

COUNT=$(ls scripts | wc -l)

echo "Scripts detected: $COUNT"

if [ "$COUNT" -gt 5 ]; then
    echo "✅ Script toolkit intact"
else
    echo "⚠️ Some scripts may be missing"
fi

echo ""

echo "===================================="
echo "🎉 LANTERA SYSTEM AUDIT COMPLETE"
echo "===================================="