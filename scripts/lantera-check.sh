#!/bin/bash

# Create logs folder if it doesn't exist
mkdir -p logs

# Create timestamp
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")

# Log file name
LOGFILE="logs/lantera-check-$TIMESTAMP.log"

# Send output to both terminal and log file
exec > >(tee -a "$LOGFILE") 2>&1

echo "====================================="
echo "LAN TERA SYSTEM DIAGNOSTIC"
echo "====================================="
echo "Log file: $LOGFILE"
echo ""

echo "1. Checking Node.js"
node -v

echo ""
echo "2. Checking npm"
npm -v

echo ""
echo "3. Checking Git status"
git status

echo ""
echo "4. Checking current branch"
git branch

echo ""
echo "5. Checking repo differences"
git diff --stat

echo ""
echo "6. Checking node_modules"
if [ -d "node_modules" ]; then
  echo "node_modules exists"
else
  echo "node_modules missing → installing..."
  npm install
fi

echo ""
echo "7. Checking Prisma schema"
if [ -f "backend/prisma/schema.prisma" ]; then
  echo "Prisma schema found"
else
  echo "Prisma schema missing"
fi

echo ""
echo "8. Generating Prisma client"
cd backend
npx prisma generate

echo ""
echo "9. Checking Prisma migration status"
npx prisma migrate status

echo ""
echo "10. Checking database connection"
npx prisma db pull

echo ""
echo "11. Backend build test"
npm run build || echo "No backend build script"

echo ""
echo "12. Backend server test"
npm run dev &
sleep 5
curl http://localhost:3000 || echo "Backend not responding"

echo ""
echo "13. Checking frontend"
cd ../frontend

if [ -d "node_modules" ]; then
  echo "Frontend dependencies installed"
else
  npm install
fi

echo ""
echo "14. Frontend build test"
npm run build || echo "No frontend build script"

echo ""
echo "====================================="
echo "Lantera diagnostic complete"
echo "====================================="
echo "Log saved to: $LOGFILE"