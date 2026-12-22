import { Router } from "express";
import {
  getEnrollments,
  createEnrollment,
  completeEnrollment,
} from "../controllers/enrollmentController.js";
import { authenticate } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";

const router = Router();

router.use(authenticate);

const reglesCreation = {
  student_id: ["required", "integer"],
  course_id: ["required", "integer"],
};

router.get("/", getEnrollments);
router.post("/", validateBody(reglesCreation), createEnrollment);
router.patch("/:id/complete", completeEnrollment);

export default router;
