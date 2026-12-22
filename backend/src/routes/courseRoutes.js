import { Router } from "express";
import {
  getCourses,
  createCourse,
  getCourse,
  updateCourse,
  deleteCourse,
  generateCourseDescriptionEndpoint,
  getCourseDescription,
} from "../controllers/courseController.js";
import { authenticate } from "../middlewares/auth.js";
import { validateBody } from "../middlewares/validate.js";

const router = Router();

const reglesCreation = {
  title: ["required", "string"],
  description: ["string"],
  price: ["required", "number", "positive"],
  duration_hours: ["required", "integer", "positive"],
  instructor_id: ["required", "integer"],
};

const reglesModification = {
  title: ["string"],
  description: ["string"],
  price: ["number", "positive"],
  duration_hours: ["integer", "positive"],
  instructor_id: ["integer"],
};

router.get("/", getCourses);
router.post("/", authenticate, validateBody(reglesCreation), createCourse);
router.get("/:id", getCourse);
router.put("/:id", authenticate, validateBody(reglesModification), updateCourse);
router.delete("/:id", authenticate, deleteCourse);
router.post(
  "/:id/generate-description",
  authenticate,
  generateCourseDescriptionEndpoint
);
router.get("/:id/description", getCourseDescription);

export default router;
