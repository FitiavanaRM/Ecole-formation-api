import { Course, Instructor, Enrollment } from "../models/index.js";
import { getPagination, buildMeta } from "../utils/pagination.js";
import {
  sendSuccess,
  sendCreated,
  sendPaginated,
  sendNoContent,
  sendError,
} from "../utils/response.js";
import {
  generateCourseDescription,
  AIConfigurationError,
} from "../config/ai.js";

// GET /api/v1/courses
export async function getCourses(req, res, next) {
  try {
    const { page, perPage, offset } = getPagination(req.query);
    const where = {};

    if (req.query.instructor_id) {
      where.instructor_id = req.query.instructor_id;
    }

    const champsAutorises = ["price", "title", "duration_hours", "created_at", "id"];
    let champTri = "id";
    if (champsAutorises.includes(req.query.sort)) {
      champTri = req.query.sort;
    }

    let direction = "ASC";
    if (String(req.query.direction).toLowerCase() === "desc") {
      direction = "DESC";
    } else if (String(req.query.direction).toLowerCase() !== "asc" && req.query.direction) {
      direction = "ASC";
    }

    const { rows, count } = await Course.findAndCountAll({
      where,
      limit: perPage,
      offset,
      order: [[champTri, direction]],
      include: [
        {
          model: Instructor,
          as: "instructor",
          attributes: ["id", "name", "specialty"],
        },
      ],
    });

    return sendPaginated(res, rows, buildMeta(count, page, perPage));
  } catch (error) {
    next(error);
  }
}

// POST /api/v1/courses
export async function createCourse(req, res, next) {
  try {
    const instructor = await Instructor.findByPk(req.body.instructor_id);
    if (!instructor) {
      return sendError(res, 422, "Validation échouée", {
        instructor_id: ["Ce formateur n'existe pas"],
      });
    }

    const course = await Course.create(req.body);
    return sendCreated(res, course, "Cours créé avec succès");
  } catch (error) {
    next(error);
  }
}

// GET /api/v1/courses/:id
export async function getCourse(req, res, next) {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [
        {
          model: Instructor,
          as: "instructor",
        },
      ],
    });

    if (!course) {
      return sendError(res, 404, "Cours introuvable");
    }

    const enrollmentsCount = await Enrollment.count({
      where: { course_id: course.id },
    });
    const courseData = course.toJSON();
    courseData.enrollments_count = enrollmentsCount;

    return sendSuccess(res, courseData, "Détails du cours");
  } catch (error) {
    next(error);
  }
}

// PUT /api/v1/courses/:id
export async function updateCourse(req, res, next) {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return sendError(res, 404, "Cours introuvable");
    }

    if (req.body.instructor_id !== undefined) {
      const instructor = await Instructor.findByPk(req.body.instructor_id);
      if (!instructor) {
        return sendError(res, 422, "Validation échouée", {
          instructor_id: ["Ce formateur n'existe pas"],
        });
      }
    }

    const champs = {};
    for (const cle of ["title", "description", "price", "duration_hours", "instructor_id"]) {
      if (req.body[cle] !== undefined) champs[cle] = req.body[cle];
    }

    await course.update(champs);
    return sendSuccess(res, course, "Cours modifié avec succès");
  } catch (error) {
    next(error);
  }
}

// DELETE /api/v1/courses/:id
export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return sendError(res, 404, "Cours introuvable");
    }

    const activeEnrollments = await Enrollment.count({
      where: { course_id: course.id, status: "active" },
    });

    if (activeEnrollments > 0) {
      return sendError(
        res,
        409,
        `Ce cours possède ${activeEnrollments} inscription(s) active(s)`
      );
    }

    await course.destroy();
    return sendNoContent(res);
  } catch (error) {
    next(error);
  }
}

// POST /api/v1/courses/:id/generate-description
export async function generateCourseDescriptionEndpoint(req, res, next) {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [{ model: Instructor, as: "instructor" }],
    });

    if (!course) {
      return sendError(res, 404, "Cours introuvable");
    }

    if (course.description && course.description.trim() !== "") {
      return sendSuccess(
        res,
        { description: course.description },
        "Description déjà disponible"
      );
    }

    let description;
    try {
      description = await generateCourseDescription(course);
    } catch (error) {
      if (error instanceof AIConfigurationError) {
        return sendError(
          res,
          503,
          "Configuration IA manquante : vérifiez les variables OPENAI_API_KEY, OPENAI_BASE_URL et OPENAI_MODEL"
        );
      }
      return sendError(res, 503, "Fournisseur IA indisponible");
    }

    await course.update({ description });
    return sendSuccess(
      res,
      { description },
      "Description générée avec succès"
    );
  } catch (error) {
    next(error);
  }
}

// GET /api/v1/courses/:id/description
export async function getCourseDescription(req, res, next) {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return sendError(res, 404, "Cours introuvable");
    }

    if (!course.description || course.description.trim() === "") {
      return sendSuccess(
        res,
        { description: null, available: false },
        "Description non disponible"
      );
    }

    return sendSuccess(
      res,
      { description: course.description, available: true },
      "Description du cours"
    );
  } catch (error) {
    next(error);
  }
}
