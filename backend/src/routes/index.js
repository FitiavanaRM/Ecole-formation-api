import { Router } from "express";
import authRoutes from "./authRoutes.js";
import instructorRoutes from "./instructorRoutes.js";
import studentRoutes from "./studentRoutes.js";
import courseRoutes from "./courseRoutes.js";
import enrollmentRoutes from "./enrollmentRoutes.js";
import webhookRoutes from "./webhookRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/instructors", instructorRoutes);
router.use("/students", studentRoutes);
router.use("/courses", courseRoutes);
router.use("/enrollments", enrollmentRoutes);
router.use("/webhooks", webhookRoutes);

export default router;