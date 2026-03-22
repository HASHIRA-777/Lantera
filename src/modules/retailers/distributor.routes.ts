import express from "express";
import { getQueue } from "./distributor.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorizeRole } from "../../middleware/role.middleware";

const router = express.Router();

/*
  Distributor order queue
*/
router.get(
  "/queue",
  authenticate,
  authorizeRole("DISTRIBUTOR"),
  getQueue
);

export default router;
