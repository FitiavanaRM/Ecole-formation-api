import { Router } from "express";
import { login } from "../controllers/authController.js";
import { validateBody } from "../middlewares/validate.js";

const router = Router();

// La validation passe d'abord
router.post(
  "/login",
  validateBody({
    email: ["required", "string", "email"],
    password: ["required", "string"],
  }),
  login
);

export default router;