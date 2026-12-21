import { Instructor } from "../models/index.js";
import { sendSuccess, sendCreated, sendError } from "../utils/response.js";

// liste de tous les formateurs
export async function getInstructors(req, res, next) {
  try {
    const instructors = await Instructor.findAll({ order: [["id", "ASC"]] });
    return sendSuccess(res, instructors, "Liste des formateurs");
  } catch (error) {
    next(error);
  }
}

// créer un formateur
export async function createInstructor(req, res, next) {
  try {
    const { name, email, specialty } = req.body;

    // L'email doit être unique
    const existant = await Instructor.findOne({ where: { email } });
    if (existant) {
      return sendError(res, 422, "Validation échouée", {
        email: ["Cet email est déjà utilisé"],
      });
    }

    const instructor = await Instructor.create({ name, email, specialty });
    return sendCreated(res, instructor, "Formateur créé avec succès");
  } catch (error) {
    next(error);
  }
}