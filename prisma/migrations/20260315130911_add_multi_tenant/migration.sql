/*
  Warnings:

  - Added the required column `distributorId` to the `DispatchBatch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `distributorId` to the `LedgerEntry` table without a default value. This is not possible if the table is not empty.
  - Added the required column `distributorId` to the `Order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `distributorId` to the `Picklist` table without a default value. This is not possible if the table is not empty.
  - Added the required column `distributorId` to the `Product` table without a default value. This is not possible if the table is not empty.
  - Added the required column `distributorId` to the `ProductBatch` table without a default value. This is not possible if the table is not empty.
  - Added the required column `distributorId` to the `Retailer` table without a default value. This is not possible if the table is not empty.
  - Added the required column `distributorId` to the `StockMovement` table without a default value. This is not possible if the table is not empty.
  - Added the required column `distributorId` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "Distributor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_DispatchBatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "distributorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "invoiceDate" DATETIME,
    "invoiceNumber" TEXT,
    "invoiceValue" REAL,
    CONSTRAINT "DispatchBatch_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_DispatchBatch" ("createdAt", "id", "invoiceDate", "invoiceNumber", "invoiceValue", "status") SELECT "createdAt", "id", "invoiceDate", "invoiceNumber", "invoiceValue", "status" FROM "DispatchBatch";
DROP TABLE "DispatchBatch";
ALTER TABLE "new_DispatchBatch" RENAME TO "DispatchBatch";
CREATE INDEX "DispatchBatch_distributorId_idx" ON "DispatchBatch"("distributorId");
CREATE TABLE "new_LedgerEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "retailerId" TEXT NOT NULL,
    "distributorId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "type" TEXT NOT NULL,
    "referenceId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LedgerEntry_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "LedgerEntry_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_LedgerEntry" ("amount", "createdAt", "id", "referenceId", "retailerId", "type") SELECT "amount", "createdAt", "id", "referenceId", "retailerId", "type" FROM "LedgerEntry";
DROP TABLE "LedgerEntry";
ALTER TABLE "new_LedgerEntry" RENAME TO "LedgerEntry";
CREATE INDEX "LedgerEntry_distributorId_idx" ON "LedgerEntry"("distributorId");
CREATE TABLE "new_Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "retailerId" TEXT NOT NULL,
    "distributorId" TEXT NOT NULL,
    "totalValue" REAL NOT NULL,
    "status" TEXT NOT NULL,
    "paymentStatus" TEXT NOT NULL,
    "dispatchSlot" TEXT NOT NULL,
    "batchId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Order_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "DispatchBatch" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Order_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Order_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Order" ("batchId", "createdAt", "dispatchSlot", "id", "paymentStatus", "retailerId", "status", "totalValue") SELECT "batchId", "createdAt", "dispatchSlot", "id", "paymentStatus", "retailerId", "status", "totalValue" FROM "Order";
DROP TABLE "Order";
ALTER TABLE "new_Order" RENAME TO "Order";
CREATE INDEX "Order_distributorId_idx" ON "Order"("distributorId");
CREATE TABLE "new_Picklist" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "batchId" TEXT NOT NULL,
    "distributorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Picklist_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "DispatchBatch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Picklist_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Picklist" ("batchId", "createdAt", "id") SELECT "batchId", "createdAt", "id" FROM "Picklist";
DROP TABLE "Picklist";
ALTER TABLE "new_Picklist" RENAME TO "Picklist";
CREATE INDEX "Picklist_distributorId_idx" ON "Picklist"("distributorId");
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "manufacturer" TEXT NOT NULL,
    "ptr" REAL NOT NULL,
    "stock" TEXT NOT NULL DEFAULT 'IN_STOCK',
    "distributorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Product_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("createdAt", "id", "manufacturer", "name", "ptr", "stock") SELECT "createdAt", "id", "manufacturer", "name", "ptr", "stock" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE INDEX "Product_distributorId_idx" ON "Product"("distributorId");
CREATE TABLE "new_ProductBatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "batchNo" TEXT NOT NULL,
    "expiryDate" DATETIME NOT NULL,
    "quantity" INTEGER NOT NULL,
    "distributorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bin" TEXT,
    "rack" TEXT,
    "shelf" TEXT,
    CONSTRAINT "ProductBatch_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ProductBatch_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_ProductBatch" ("batchNo", "bin", "createdAt", "expiryDate", "id", "productId", "quantity", "rack", "shelf") SELECT "batchNo", "bin", "createdAt", "expiryDate", "id", "productId", "quantity", "rack", "shelf" FROM "ProductBatch";
DROP TABLE "ProductBatch";
ALTER TABLE "new_ProductBatch" RENAME TO "ProductBatch";
CREATE INDEX "ProductBatch_distributorId_idx" ON "ProductBatch"("distributorId");
CREATE TABLE "new_Retailer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "creditLimit" REAL NOT NULL,
    "outstanding" REAL NOT NULL DEFAULT 0,
    "distributorId" TEXT NOT NULL,
    CONSTRAINT "Retailer_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Retailer" ("creditLimit", "id", "name", "outstanding", "phone") SELECT "creditLimit", "id", "name", "outstanding", "phone" FROM "Retailer";
DROP TABLE "Retailer";
ALTER TABLE "new_Retailer" RENAME TO "Retailer";
CREATE INDEX "Retailer_distributorId_idx" ON "Retailer"("distributorId");
CREATE TABLE "new_StockMovement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "distributorId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "reference" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StockMovement_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "ProductBatch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "StockMovement_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_StockMovement" ("batchId", "createdAt", "id", "quantity", "reference", "type") SELECT "batchId", "createdAt", "id", "quantity", "reference", "type" FROM "StockMovement";
DROP TABLE "StockMovement";
ALTER TABLE "new_StockMovement" RENAME TO "StockMovement";
CREATE INDEX "StockMovement_distributorId_idx" ON "StockMovement"("distributorId");
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "phone" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'RETAILER',
    "retailerId" TEXT,
    "distributorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "User_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "User_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_User" ("createdAt", "id", "password", "phone", "retailerId", "role") SELECT "createdAt", "id", "password", "phone", "retailerId", "role" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");
CREATE INDEX "User_distributorId_idx" ON "User"("distributorId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
