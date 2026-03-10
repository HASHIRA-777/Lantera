import { Router } from "express";
import { pickItemController, executePicklistController } from "../controllers/warehouse.controller";

const router = Router();

router.patch("/pick/:id", pickItemController);
router.post("/execute/:id", executePicklistController);

export default router;