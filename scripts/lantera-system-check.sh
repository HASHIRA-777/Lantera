#!/bin/bash

echo "=============================="
echo "LANETRA SYSTEM CHECK"
echo "=============================="

echo ""
echo "1. Checking Node"
node -v

echo ""
echo "2. Checking NPM"
npm -v

echo ""
echo "3. Checking Typescript Compile"
npx tsc --noEmit

if [ $? -eq 0 ]; then
  echo "Typescript compile: OK"
else
  echo "Typescript compile: FAILED"
fi

echo ""
echo "4. Checking Prisma Client"
npx prisma generate

echo ""
echo "5. Checking Prisma Schema"
npx prisma validate

echo ""
echo "6. Checking Routes Compilation"
npx ts-node src/server.ts &
SERVER_PID=$!

sleep 3

kill $SERVER_PID

echo ""
echo "=============================="
echo "SYSTEM CHECK COMPLETE"
echo "=============================="