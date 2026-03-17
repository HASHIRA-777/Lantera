import { Router } from "express";
import { buildPicklist } from "./picklist.service";
import { executePicklist } from "./picklistExecution.service";

const router = Router();

/* ===============================
   GENERATE PICKLIST
================================ */

router.post("/generate/:batchId", async (req, res) => {

  try {

    const { batchId } = req.params;

    const result = await buildPicklist(batchId);

    res.json(result);

  } catch (error: any) {

    res.status(400).json({
      error: error.message
    });

  }

});

/* ===============================
   EXECUTE PICKLIST  ✅ FIX HERE
================================ */

router.post("/execute/:picklistId", async (req, res) => {

  try {

    const { picklistId } = req.params;

    const result = await executePicklist(Number(picklistId));

    res.json(result);

  } catch (error: any) {

    res.status(400).json({
      error: error.message
    });

  }

});

export default router;