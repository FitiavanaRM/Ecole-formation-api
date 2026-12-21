// on décrit les règles de chaque champ, il renvoie les erreurs
const isEmpty = (valeur) => valeur === undefined || valeur === null || valeur === "";
const isNumber = (valeur) =>
  typeof valeur !== "boolean" && valeur !== "" && valeur !== null && !isNaN(Number(valeur));

// Chaque règle renvoie true si OK, sinon le message d'erreur
const regles = {
  required: (v) => !isEmpty(v) || "Ce champ est obligatoire",
  string: (v) => typeof v === "string" || "Ce champ doit être un texte",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Format d'email invalide",
  number: (v) => isNumber(v) || "Ce champ doit être un nombre",
  integer: (v) => (isNumber(v) && Number.isInteger(Number(v))) || "Ce champ doit être un entier",
  positive: (v) => (isNumber(v) && Number(v) > 0) || "Ce champ doit être supérieur à 0",
};

// Retourne un objet d'erreurs, vide si tout est correct
export function validate(data, rules) {
  const errors = {};
  for (const champ of Object.keys(rules)) {
    const valeur = data[champ];
    const listeRegles = rules[champ];

    // Un champ non obligatoire et vide est simplement ignoré
    if (!listeRegles.includes("required") && isEmpty(valeur)) continue;
    for (const nomRegle of listeRegles) {
      const resultat = regles[nomRegle](valeur);
      if (resultat !== true) {
        errors[champ] = [resultat];
        break;
      }
    }
  }

  return errors;
}