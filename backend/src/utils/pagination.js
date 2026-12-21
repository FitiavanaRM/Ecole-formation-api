export function getPagination(query) {
  let page = parseInt(query.page, 10);
  let perPage = parseInt(query.per_page, 10);

  // Valeurs par défaut si absentes ou invalides
  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(perPage) || perPage < 1) perPage = 15;
  if (perPage > 100) perPage = 100;

  // offset = nombre de lignes à sauter
  const offset = (page - 1) * perPage;
  return { page, perPage, offset };
}

// Construit l'objet "meta" demandé par le sujet
export function buildMeta(total, page, perPage) {
  return {
    total,
    current_page: page,
    last_page: Math.max(1, Math.ceil(total / perPage)),
    per_page: perPage,
  };
}