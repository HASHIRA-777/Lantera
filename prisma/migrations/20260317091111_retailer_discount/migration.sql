-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Retailer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "creditLimit" REAL NOT NULL,
    "outstanding" REAL NOT NULL DEFAULT 0,
    "distributorId" TEXT NOT NULL,
    "address" TEXT,
    "state" TEXT,
    "discountPercent" REAL NOT NULL DEFAULT 0,
    CONSTRAINT "Retailer_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Retailer" ("address", "creditLimit", "distributorId", "id", "name", "outstanding", "phone", "state") SELECT "address", "creditLimit", "distributorId", "id", "name", "outstanding", "phone", "state" FROM "Retailer";
DROP TABLE "Retailer";
ALTER TABLE "new_Retailer" RENAME TO "Retailer";
CREATE INDEX "Retailer_distributorId_idx" ON "Retailer"("distributorId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
