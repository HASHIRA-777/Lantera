import { Router } from "express"
import { createReturnController } from "./returns.controller"

const router = Router()

router.post("/create", createReturnController)

export default router