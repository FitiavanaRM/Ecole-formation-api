import jwt from "jsonwebtoken";
import { sendError } from "../utils/response.js";

// À placer devant une route pour la protéger : router.post("/", authenticate, controleur)
export function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const [type, token] = header.split(" ");

  if (type !== "Bearer" || !token) {
    return sendError(res, 401, "Token manquant : utilisez l'en-tête Authorization: Bearer <token>");
  }

  try {
    // verify() contrôle la signature ET la date d'expiration
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    const message = error.name === "TokenExpiredError" ? "Token expiré" : "Token invalide";
    return sendError(res, 401, message);
  }
}