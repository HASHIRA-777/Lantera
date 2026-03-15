-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "manufacturer" TEXT NOT NULL,
    "ptr" REAL NOT NULL,
    "mrp" REAL NOT NULL DEFAULT 0,
    "stock" TEXT NOT NULL DEFAULT 'IN_STOCK',
    "distributorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Product_distributorId_fkey" FOREIGN KEY ("distributorId") REFERENCES "Distributor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("createdAt", "distributorId", "id", "manufacturer", "name", "ptr", "stock") SELECT "createdAt", "distributorId", "id", "manufacturer", "name", "ptr", "stock" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE INDEX "Product_distributorId_idx" ON "Product"("distributorId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
