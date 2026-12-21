import { sendError } from "../utils/response.js";

// Route inconnue
export function notFound(req, res) {
  return sendError(res, 404, `Route introuvable : ${req.method} ${req.originalUrl}`);
}

// Gestionnaire d'erreurs
export function errorHandler(err, req, res, next) {
  // JSON mal écrit dans le corps de la requête
  if (err.type === "entity.parse.failed") {
    return sendError(res, 400, "JSON invalide dans le corps de la requête");
  }

  console.error(err);
  return sendError(res, 500, "Erreur interne du serveur");
}