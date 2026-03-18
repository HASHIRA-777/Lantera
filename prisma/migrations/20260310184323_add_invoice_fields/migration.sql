-- AlterTable
ALTER TABLE "DispatchBatch" ADD COLUMN "invoiceDate" DATETIME;
ALTER TABLE "DispatchBatch" ADD COLUMN "invoiceNumber" TEXT;
ALTER TABLE "DispatchBatch" ADD COLUMN "invoiceValue" REAL;
