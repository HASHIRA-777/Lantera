-- AlterTable
ALTER TABLE "Retailer" ADD COLUMN "address" TEXT;
ALTER TABLE "Retailer" ADD COLUMN "state" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Invoice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "invoiceNumber" TEXT NOT NULL,
    "distributorId" TEXT NOT NULL,
    "retailerId" TEXT NOT NULL,
    "dispatchBatchId" TEXT,
    "subtotal" REAL NOT NULL,
    "sgst" REAL NOT NULL,
    "cgst" REAL NOT NULL,
    "igst" REAL NOT NULL DEFAULT 0,
    "roundoff" REAL NOT NULL,
    "total" REAL NOT NULL,
    "placeOfSupply" TEXT,
    "status" TEXT NOT NULL DEFAULT 'GENERATED',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Invoice_retailerId_fkey" FOREIGN KEY ("retailerId") REFERENCES "Retailer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Invoice" ("cgst", "createdAt", "dispatchBatchId", "distributorId", "id", "invoiceNumber", "retailerId", "roundoff", "sgst", "status", "subtotal", "total") SELECT "cgst", "createdAt", "dispatchBatchId", "distributorId", "id", "invoiceNumber", "retailerId", "roundoff", "sgst", "status", "subtotal", "total" FROM "Invoice";
DROP TABLE "Invoice";
ALTER TABLE "new_Invoice" RENAME TO "Invoice";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
