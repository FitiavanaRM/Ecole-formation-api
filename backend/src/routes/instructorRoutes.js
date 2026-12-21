import { Router } from "express";
import { getInstructors, createInstructor } from "../controllers/instructorController.js";
import { authenticate } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";

const router = Router();

// Liste publique
router.get("/", getInstructors);

// Création
router.post(
  "/",
  authenticate,
  validateBody({
    name: ["required", "string"],
    email: ["required", "string", "email"],
    specialty: ["required", "string"],
  }),
  createInstructor
);

export default router;