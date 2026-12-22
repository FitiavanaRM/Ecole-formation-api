// Fonctions pour renvoyer toujours le même format JSON
// Succès 
export function sendSuccess(res, data = {}, message = "Opération réussie", status = 200) {
  return res.status(status).json({ success: true, data, message });
}

// Création
export function sendCreated(res, data, message = "Ressource créée avec succès") {
  return sendSuccess(res, data, message, 201);
}

// Liste paginée
export function sendPaginated(res, data, meta, message = "Liste récupérée avec succès") {
  return res.status(200).json({ success: true, data, message, meta });
}

// Suppression réussie
export function sendNoContent(res) {
  return res.status(204).send();
}

// Erreur
export function sendError(res, status, message, errors) {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(status).json(body);
}