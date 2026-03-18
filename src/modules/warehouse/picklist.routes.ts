import { Router } from "express";
import { prisma } from "../../core/db/prisma";
import { TenantRequest } from "../../core/tenant/tenant.middleware";

const router = Router();

/* ===============================
   GET ALL PICKLISTS
================================ */

router.get("/", async (req: TenantRequest, res) => {
  try {
    const distributorId = req.tenant?.distributorId;

    const picklists = await prisma.picklist.findMany({
      where: { distributorId },
      include: {
        items: {
          include: {
            product: true,
            batch: true
          }
        },
        batch: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json(picklists);

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch picklists" });
  }
});

/* ===============================
   (KEEP YOUR EXISTING ROUTES BELOW)
   DO NOT duplicate export
================================ */

// 👉 paste your existing routes here (execute, generate etc)

export default router;