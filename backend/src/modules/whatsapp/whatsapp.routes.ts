import { Router } from "express"
import { createWhatsappOrder } from "./whatsapp.controller"

const router = Router()

router.post("/order", createWhatsappOrder)

export default router