-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_DispatchBatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_DispatchBatch" ("createdAt", "id") SELECT "createdAt", "id" FROM "DispatchBatch";
DROP TABLE "DispatchBatch";
ALTER TABLE "new_DispatchBatch" RENAME TO "DispatchBatch";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
