/*
  Warnings:

  - Added the required column `batchId` to the `PicklistItem` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_PicklistItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "picklistId" INTEGER NOT NULL,
    "productId" TEXT NOT NULL,
    "requiredQty" INTEGER NOT NULL,
    "pickedQty" INTEGER NOT NULL DEFAULT 0,
    "batchId" TEXT NOT NULL,
    CONSTRAINT "PicklistItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PicklistItem_picklistId_fkey" FOREIGN KEY ("picklistId") REFERENCES "Picklist" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_PicklistItem" ("id", "pickedQty", "picklistId", "productId", "requiredQty") SELECT "id", "pickedQty", "picklistId", "productId", "requiredQty" FROM "PicklistItem";
DROP TABLE "PicklistItem";
ALTER TABLE "new_PicklistItem" RENAME TO "PicklistItem";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
