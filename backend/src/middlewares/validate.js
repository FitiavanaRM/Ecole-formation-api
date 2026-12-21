import { validate } from "../utils/validator.js";
import { sendError } from "../utils/response.js";

// Utilisation dans une route
export function validateBody(rules) {
  return (req, res, next) => {
    // "|| {}" : sans corps de requête, req.body peut être undefined
    const errors = validate(req.body || {}, rules);
    if (Object.keys(errors).length > 0) {
      return sendError(res, 422, "Validation échouée", errors);
    }

    // on passe au controleur si tout est OK
    next();
  };
}