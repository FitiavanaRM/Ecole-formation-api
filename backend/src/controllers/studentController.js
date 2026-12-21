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

// GET /api/v1/students/:id : détails + inscriptions (avec le cours de chacune)
export async function getStudent(req, res, next) {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [
        {
          model: Enrollment,
          as: "enrollments",
          include: [{ model: Course, as: "course", attributes: ["id", "title", "price"] }],
        },
      ],
    });

    if (!student) {
      return sendError(res, 404, "Étudiant introuvable");
    }

    return sendSuccess(res, student, "Détails de l'étudiant");
  } catch (error) {
    next(error);
  }
}

// PUT /api/v1/students/:id
export async function updateStudent(req, res, next) {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      return sendError(res, 404, "Étudiant introuvable");
    }

    // On ne garde que les champs réellement envoyés
    const champs = {};
    for (const cle of ["name", "email", "phone"]) {
      if (req.body[cle] !== undefined) champs[cle] = req.body[cle];
    }

    // Si l'email change, il ne doit pas déjà appartenir à quelqu'un d'autre
    if (champs.email && champs.email !== student.email) {
      const autre = await Student.findOne({ where: { email: champs.email } });
      if (autre) {
        return sendError(res, 422, "Validation échouée", {
          email: ["Cet email est déjà utilisé"],
        });
      }
    }

    await student.update(champs);
    return sendSuccess(res, student, "Étudiant modifié avec succès");
  } catch (error) {
    next(error);
  }
}

// DELETE /api/v1/students/:id
export async function deleteStudent(req, res, next) {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      return sendError(res, 404, "Étudiant introuvable");
    }

    await student.destroy();
    return sendNoContent(res);
  } catch (error) {
    next(error);
  }
}