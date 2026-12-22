import OpenAI from "openai";

// Crée une erreur simple pour les problèmes de configuration IA
export class AIConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "AIConfigurationError";
  }
}

// Appelle le fournisseur compatible OpenAI pour générer une description
export async function generateCourseDescription(course) {
  const apiKey = process.env.OPENAI_API_KEY;
  const baseUrl = process.env.OPENAI_BASE_URL;
  const model = process.env.OPENAI_MODEL;

  if (!apiKey || !baseUrl || !model) {
    throw new AIConfigurationError("Configuration IA incomplète");
  }

  const client = new OpenAI({
    apiKey,
    baseURL: baseUrl,
  });

  const specialty = course.instructor
    ? course.instructor.specialty
    : "non renseignée";

  const systemPrompt =
    "Tu es un expert en marketing de formation. Tu rédiges des descriptions courtes et percutantes pour des pages de cours en ligne.\nRéponds uniquement en français. Maximum 4 phrases.";

  const userPrompt =
    `Génère une description marketing pour ce cours :\n` +
    `Titre : ${course.title}\n` +
    `Durée : ${course.duration_hours} heures\n` +
    `Formateur spécialisé en : ${specialty}`;

  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const description = response.choices[0]?.message?.content;
  if (!description) {
    throw new Error("Réponse IA vide");
  }

  return description.trim();
}
