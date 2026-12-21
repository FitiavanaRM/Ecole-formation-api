import { Op } from "sequelize";
import { Student, Enrollment, Course } from "../models/index.js";
import { getPagination, buildMeta } from "../utils/pagination.js";
import {
  sendSuccess,
  sendCreated,
  sendPaginated,
  sendNoContent,
  sendError,
} from "../utils/response.js";

// GET /api/v1/students?page=1&per_page=15&name=andry
export async function getStudents(req, res, next) {
  try {
    const { page, perPage, offset } = getPagination(req.query);

    // Filtre par nom
    const where = {};
    if (req.query.name) {
      where.name = { [Op.like]: `%${String(req.query.name)}%` };
    }

    const { rows, count } = await Student.findAndCountAll({
      where,
      limit: perPage,
      offset,
      order: [["id", "ASC"]],
    });

    return sendPaginated(res, rows, buildMeta(count, page, perPage));
  } catch (error) {
    next(error);
  }
}

// POST /api/v1/students
export async function createStudent(req, res, next) {
  try {
    const { name, email, phone } = req.body;
    const existant = await Student.findOne({ where: { email } });
    if (existant) {
      return sendError(res, 422, "Validation échouée", {
        email: ["Cet email est déjà utilisé"],
      });
    }

    const student = await Student.create({ name, email, phone });
    return sendCreated(res, student, "Étudiant créé avec succès");
  } catch (error) {
    next(error);
  }
}