import { Enrollment, Student, Course } from "../models/index.js";
import { getPagination, buildMeta } from "../utils/pagination.js";
import { sendSuccess, sendCreated, sendPaginated, sendError } from "../utils/response.js";

// GET /api/v1/enrollments
export async function getEnrollments(req, res, next) {
  try {
    const where = {};
    const errors = {};

    if (req.query.status) {
      const statutsAutorises = ["pending", "active", "completed"];
      if (!statutsAutorises.includes(req.query.status)) {
        errors.status = ["Le statut doit être pending, active ou completed"];
      } else {
        where.status = req.query.status;
      }
    }

    if (req.query.payment_status) {
      const paiementsAutorises = ["unpaid", "paid"];
      if (!paiementsAutorises.includes(req.query.payment_status)) {
        errors.payment_status = ["Le paiement doit être unpaid ou paid"];
      } else {
        where.payment_status = req.query.payment_status;
      }
    }

    if (Object.keys(errors).length > 0) {
      return sendError(res, 422, "Validation échouée", errors);
    }

    const { page, perPage, offset } = getPagination(req.query);
    const { rows, count } = await Enrollment.findAndCountAll({
      where,
      limit: perPage,
      offset,
      order: [["id", "ASC"]],
      include: [
        { model: Student, as: "student", attributes: ["id", "name", "email"] },
        { model: Course, as: "course", attributes: ["id", "title", "price"] },
      ],
    });

    return sendPaginated(res, rows, buildMeta(count, page, perPage));
  } catch (error) {
    next(error);
  }
}

// POST /api/v1/enrollments
export async function createEnrollment(req, res, next) {
  try {
    const student = await Student.findByPk(req.body.student_id);
    if (!student) {
      return sendError(res, 404, "Étudiant introuvable");
    }

    const course = await Course.findByPk(req.body.course_id);
    if (!course) {
      return sendError(res, 404, "Cours introuvable");
    }

    const existante = await Enrollment.findOne({
      where: {
        student_id: req.body.student_id,
        course_id: req.body.course_id,
      },
    });
    if (existante) {
      return sendError(res, 409, "Cet étudiant est déjà inscrit à ce cours");
    }

    const enrollment = await Enrollment.create({
      student_id: req.body.student_id,
      course_id: req.body.course_id,
      status: "pending",
      payment_status: "unpaid",
    });

    return sendCreated(res, enrollment, "Inscription créée avec succès");
  } catch (error) {
    next(error);
  }
}

// PATCH /api/v1/enrollments/:id/complete
export async function completeEnrollment(req, res, next) {
  try {
    const enrollment = await Enrollment.findByPk(req.params.id);
    if (!enrollment) {
      return sendError(res, 404, "Inscription introuvable");
    }

    await enrollment.update({ status: "completed" });
    return sendSuccess(res, enrollment, "Inscription terminée avec succès");
  } catch (error) {
    next(error);
  }
}
