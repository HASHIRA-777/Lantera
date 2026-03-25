import { Response } from "express";
import { prisma } from "../../core/db/prisma";
import { TenantRequest } from "../../core/tenant/tenant.middleware";
import { generateInvoice } from "../finance/invoice.service";

/* ===============================
   UPDATE PICKED QUANTITY
================================ */

export const pickItem = async (req: TenantRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    const pickedQty = Number(req.body.pickedQty);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid picklist item ID"
      });
    }

    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    if (!Number.isInteger(pickedQty) || pickedQty <= 0) {
      return res.status(400).json({
        error: "Invalid picked quantity"
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const item = await tx.picklistItem.findFirst({
        where: {
          id,
          distributorId
        }
      });

      if (!item) {
        throw new Error("Picklist item not found");
      }

      const newTotal = item.pickedQty + pickedQty;

      if (newTotal > item.requiredQty) {
        throw new Error("Picked quantity exceeds required quantity");
      }

      const stockUpdate = await tx.productBatch.updateMany({
        where: {
          id: item.batchId,
          distributorId,
          quantity: {
            gte: pickedQty
          }
        },
        data: {
          quantity: {
            decrement: pickedQty
          }
        }
      });

      if (stockUpdate.count === 0) {
        throw new Error("Insufficient stock in batch");
      }

      const updated = await tx.picklistItem.update({
        where: { id },
        data: {
          pickedQty: newTotal
        }
      });

      await tx.stockMovement.create({
        data: {
          batchId: item.batchId,
          distributorId,
          quantity: -pickedQty,
          type: "PICK",
          reference: `picklistItem:${item.id}`
        }
      });

      return updated;
    });

    res.json(result);
  } catch (error: any) {
    console.error(error);
    res.status(400).json({
      error: error.message || "Failed to pick item"
    });
  }
};

/* ===============================
   COMPLETE PICKLIST
================================ */

export const completePicklist = async (req: TenantRequest, res: Response) => {
  try {
    const { batchId } = req.params;
    const distributorId = req.tenant?.distributorId;

    if (!distributorId) {
      return res.status(400).json({
        error: "Distributor context missing"
      });
    }

    // ✅ Find picklist
    const picklist = await prisma.picklist.findFirst({
      where: {
        batchId,
        distributorId
      }
    });

    if (!picklist) {
      return res.status(404).json({
        error: "Picklist not found"
      });
    }

    // ✅ Get items
    const items = await prisma.picklistItem.findMany({
      where: {
        picklistId: picklist.id,
        distributorId
      }
    });

    if (items.length === 0) {
      return res.status(400).json({
        error: "No items in picklist"
      });
    }

    // ❌ Ensure fully picked
    const incomplete = items.some(
      item => item.pickedQty < item.requiredQty
    );

    if (incomplete) {
      return res.status(400).json({
        error: "Picklist not fully picked"
      });
    }

    // ✅ Mark batch ready
    await prisma.dispatchBatch.update({
      where: { id: batchId },
      data: {
        status: "READY_FOR_DISPATCH"
      }
    });

    // ✅ Generate invoice
    const invoice = await generateInvoice(batchId);

    res.json({
      message: "Picklist completed, batch ready + invoice generated",
      invoice
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      error: error.message || "Failed to complete picklist"
    });
  }
};