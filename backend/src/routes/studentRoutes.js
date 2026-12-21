import { Router } from "express";
import {
  getStudents,
  createStudent,
  getStudent,
  updateStudent,
  deleteStudent,
} from "../controllers/studentController.js";
import { authenticate } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";

const router = Router();

// Toutes les routes de ce fichier exigent un token
router.use(authenticate);

// Règles pour la création
const reglesCreation = {
  name: ["required", "string"],
  email: ["required", "string", "email"],
  phone: ["string"],
};

// Règles pour la modification
const reglesModification = {
  name: ["string"],
  email: ["string", "email"],
  phone: ["string"],
};

router.get("/", getStudents);
router.post("/", validateBody(reglesCreation), createStudent);
router.get("/:id", getStudent);
router.put("/:id", validateBody(reglesModification), updateStudent);
router.delete("/:id", deleteStudent);

export default router;