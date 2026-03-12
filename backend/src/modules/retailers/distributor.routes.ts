import { Router } from "express";
import { getQueue } from "./distributor.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRole } from "../../middleware/role.middleware";

const router = Router();

console.log("Distributor routes loaded");

router.get(
  "/queue",
  authenticate,
  authorizeRole("DISTRIBUTOR"),
  getQueue
);

export default router;