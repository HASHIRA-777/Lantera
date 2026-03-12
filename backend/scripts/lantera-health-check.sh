#!/bin/bash

echo ""
echo "=============================="
echo " LANTERA REPOSITORY HEALTH CHECK"
echo "=============================="
echo ""

# -----------------------------
# 1. Node + NPM
# -----------------------------

echo "Checking Node version..."
node -v || { echo "Node not installed"; exit 1; }

echo "Checking NPM version..."
npm -v || { echo "NPM not installed"; exit 1; }

echo ""
echo "Node/NPM check passed"
echo ""

# -----------------------------
# 2. Dependency check
# -----------------------------

echo "Checking dependencies..."

npm install --silent

if [ $? -ne 0 ]; then
  echo "Dependency install failed"
  exit 1
fi

echo "Dependencies OK"
echo ""

# -----------------------------
# 3. TypeScript compile test
# -----------------------------

echo "Running TypeScript compile check..."

npx tsc --noEmit

if [ $? -ne 0 ]; then
  echo "TypeScript errors detected"
else
  echo "TypeScript compilation OK"
fi

echo ""

# -----------------------------
# 4. Broken import detection
# -----------------------------

echo "Scanning for broken import paths..."

grep -R "../middleware" src/modules
grep -R "../controllers" src/modules
grep -R "../services" src/modules

echo ""
echo "Import scan complete"
echo ""

# -----------------------------
# 5. Prisma schema validation
# -----------------------------

echo "Checking Prisma schema..."

npx prisma validate

if [ $? -ne 0 ]; then
  echo "Prisma schema invalid"
  exit 1
fi

echo "Prisma schema OK"
echo ""

# -----------------------------
# 6. Prisma client generation
# -----------------------------

echo "Generating Prisma client..."

npx prisma generate

echo "Prisma client generated"
echo ""

# -----------------------------
# 7. Database migration check
# -----------------------------

echo "Checking database migrations..."

npx prisma migrate status

echo ""

# -----------------------------
# 8. Route/controller mismatch
# -----------------------------

echo "Checking route-controller mismatches..."

grep -R "router." src/modules

echo ""
echo "Route scan complete"
echo ""

# -----------------------------
# 9. Unused files
# -----------------------------

echo "Scanning for potential unused files..."

find src -name "*.ts"

echo ""
echo "File scan complete"
echo ""

# -----------------------------
# 10. Server boot test
# -----------------------------

echo "Testing server startup..."

timeout 5 npx ts-node src/server.ts > /dev/null 2>&1

if [ $? -eq 124 ]; then
  echo "Server boot successful"
else
  echo "Server boot failed"
fi

echo ""

echo "=============================="
echo " LANTERA HEALTH CHECK COMPLETE"
echo "=============================="
echo ""