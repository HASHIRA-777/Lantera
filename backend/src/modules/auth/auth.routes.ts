import { Router } from "express";
import { login } from "./auth.controller";

const router = Router();

router.post("/login", (req, res, next) => {
  console.log("AUTH ROUTE HIT");
  next();
}, login);

export default router;