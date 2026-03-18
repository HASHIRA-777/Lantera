-- Manual migration script for multi-tenant support
-- This is a backup/reference script
-- Use `npx prisma migrate dev --name add_multi_tenant_support` when Node.js is fixed

-- Step 1: Create Distributor table
CREATE TABLE IF NOT EXISTS "Distributor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Step 2: Add distributorId columns to tenant-scoped tables
-- Note: These will fail if tables already have distributorId
-- Prisma migrate will handle this properly

-- User table
ALTER TABLE "User" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "User_distributorId_idx" ON "User"("distributorId");

-- Retailer table  
ALTER TABLE "Retailer" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "Retailer_distributorId_idx" ON "Retailer"("distributorId");

-- Product table
ALTER TABLE "Product" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "Product_distributorId_idx" ON "Product"("distributorId");

-- ProductBatch table
ALTER TABLE "ProductBatch" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "ProductBatch_distributorId_idx" ON "ProductBatch"("distributorId");

-- Order table
ALTER TABLE "Order" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "Order_distributorId_idx" ON "Order"("distributorId");

-- DispatchBatch table
ALTER TABLE "DispatchBatch" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "DispatchBatch_distributorId_idx" ON "DispatchBatch"("distributorId");

-- Picklist table
ALTER TABLE "Picklist" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "Picklist_distributorId_idx" ON "Picklist"("distributorId");

-- LedgerEntry table
ALTER TABLE "LedgerEntry" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "LedgerEntry_distributorId_idx" ON "LedgerEntry"("distributorId");

-- StockMovement table
ALTER TABLE "StockMovement" ADD COLUMN "distributorId" TEXT;
CREATE INDEX "StockMovement_distributorId_idx" ON "StockMovement"("distributorId");

-- Step 3: Add foreign key constraints
-- Prisma will handle these automatically, but for reference:

-- ALTER TABLE "User" ADD CONSTRAINT "User_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor"("id");
-- ALTER TABLE "Retailer" ADD CONSTRAINT "Retailer_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor"("id");
-- ... (repeat for all tables)

-- IMPORTANT: Before running migration on production data:
-- 1. Create a default distributor record
-- 2. Update all existing records with the default distributorId
-- 3. Then make distributorId NOT NULL
