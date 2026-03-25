import { Router } from "express";
import { pickItem, completePicklist } from "./picklist.controller";
import { buildPicklist } from "./picklist.service";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();

/* ===============================
   BUILD PICKLIST
================================ */
router.post("/:batchId", authenticate, async (req, res) => {
  try {
    const result = await buildPicklist(req.params.batchId);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/* ===============================
   GET PICKLIST
================================ */
router.get("/:batchId", authenticate, async (req, res) => {
  try {
    const result = await buildPicklist(req.params.batchId);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

/* ===============================
   COMPLETE PICKLIST 🔥
================================ */
router.post("/complete/:batchId", authenticate, completePicklist);

/* ===============================
   PICK ITEM
================================ */
router.patch("/item/:id/pick", authenticate, pickItem);

export default router;