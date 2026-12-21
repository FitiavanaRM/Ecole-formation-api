import { Router } from "express";
import authRoutes from "./authRoutes.js";
import instructorRoutes from "./instructorRoutes.js";
import studentRoutes from "./studentRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/instructors", instructorRoutes);
router.use("/students", studentRoutes);

export default router;