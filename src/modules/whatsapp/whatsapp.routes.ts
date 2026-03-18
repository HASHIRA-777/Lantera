import { Router } from "express";
import {
  receiveMessage,
  confirmOrder
} from "./whatsapp.controller";

const router = Router();

router.post("/incoming", receiveMessage);
router.post("/confirm", confirmOrder);

export default router;