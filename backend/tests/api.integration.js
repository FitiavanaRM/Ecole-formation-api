import "dotenv/config";
import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import crypto from "node:crypto";
import app from "../src/app.js";
import sequelize from "../src/config/database.js";
import { Enrollment } from "../src/models/index.js";

let server;
let baseUrl;
let token;
let mockAiServer;
let mockAiCalls = 0;
let mockAiBaseUrl;
let ancienneBaseUrl;
let ancienneCle;
let ancienModele;

// Démarre l'API sur un port libre choisi automatiquement
before(async () => {
  mockAiServer = http.createServer((req, res) => {
    let body = "";
    req.on("data", (part) => {
      body += part;
    });
    req.on("end", () => {
      if (req.url === "/v1/chat/completions") {
        mockAiCalls += 1;
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({
          choices: [
            {
              message: {
                role: "assistant",
                content: "Découvrez ce cours complet et pratique. Progressez à votre rythme avec un formateur expert.",
              },
            },
          ],
        }));
        return;
      }
      res.writeHead(404);
      res.end();
    });
  });

  await new Promise((resolve) => {
    mockAiServer.listen(0, "127.0.0.1", resolve);
  });

  ancienneCle = process.env.OPENAI_API_KEY;
  ancienneBaseUrl = process.env.OPENAI_BASE_URL;
  ancienModele = process.env.OPENAI_MODEL;
  const mockPort = mockAiServer.address().port;
  process.env.OPENAI_API_KEY = "cle-test-sans-service-reel";
  mockAiBaseUrl = `http://127.0.0.1:${mockPort}/v1`;
  process.env.OPENAI_BASE_URL = mockAiBaseUrl;
  process.env.OPENAI_MODEL = "modele-test";

  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://localhost:${server.address().port}/api/v1`;
});

// Arrête proprement le serveur et la connexion MySQL
after(async () => {
  server.closeAllConnections();
  server.close();
  await new Promise((resolve) => mockAiServer.close(resolve));
  if (ancienneCle === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = ancienneCle;
  if (ancienneBaseUrl === undefined) delete process.env.OPENAI_BASE_URL;
  else process.env.OPENAI_BASE_URL = ancienneBaseUrl;
  if (ancienModele === undefined) delete process.env.OPENAI_MODEL;
  else process.env.OPENAI_MODEL = ancienModele;
  await sequelize.close();
});

// Envoie une requête et renvoie { status, body }
async function appeler(methode, chemin, corps, avecToken = true) {
  const headers = { "Content-Type": "application/json" };
  if (avecToken && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(baseUrl + chemin, {
    method: methode,
    headers,
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const texte = await res.text();
  return { status: res.status, body: texte ? JSON.parse(texte) : null };
}

// Envoie exactement la même chaîne JSON utilisée pour calculer la signature
async function appelerWebhook(payloadTexte, signature) {
  const headers = { "Content-Type": "application/json" };
  if (signature) headers["X-Webhook-Signature"] = signature;

  const res = await fetch(baseUrl + "/webhooks/payment", {
    method: "POST",
    headers,
    body: payloadTexte,
  });
  const texte = await res.text();
  return { status: res.status, body: texte ? JSON.parse(texte) : null };
}

function creerSignature(payloadTexte) {
  const secret = process.env.WEBHOOK_SECRET || "secret_examen_2027";
  return "sha256=" + crypto
    .createHmac("sha256", secret)
    .update(payloadTexte)
    .digest("hex");
}

// ---------- Authentification ----------
test("login : identifiants corrects -> 200 et token", async () => {
  const { status, body } = await appeler(
    "POST", "/auth/login",
    { email: "admin@ecole.mg", password: "Password123!" }, false
  );
  assert.equal(status, 200);
  token = body.data.token;
  assert.ok(token);
});

test("login : mauvais mot de passe -> 401", async () => {
  const { status } = await appeler("POST", "/auth/login", { email: "admin@ecole.mg", password: "faux" }, false);
  assert.equal(status, 401);
});

test("login : champs manquants -> 422", async () => {
  const { status, body } = await appeler("POST", "/auth/login", { email: "abc" }, false);
  assert.equal(status, 422);
  assert.ok(body.errors.password);
});

// ---------- Instructors ----------
test("GET instructors (public) -> 200, 3 formateurs", async () => {
  const { status, body } = await appeler("GET", "/instructors", null, false);
  assert.equal(status, 200);
  assert.equal(body.data.length, 3);
});

test("POST instructors sans token -> 401", async () => {
  const { status } = await appeler("POST", "/instructors", { name: "X", email: "x@x.mg", specialty: "Y" }, false);
  assert.equal(status, 401);
});

test("POST instructors avec token -> 201", async () => {
  const { status, body } = await appeler("POST", "/instructors", { name: "Test Formateur", email: "test@ecole.mg", specialty: "Réseaux" });
  assert.equal(status, 201);
  assert.ok(body.data.id);
});

test("POST instructors email en double -> 422", async () => {
  const { status, body } = await appeler("POST", "/instructors", { name: "Test Formateur", email: "test@ecole.mg", specialty: "Réseaux" });
  assert.equal(status, 422);
  assert.ok(body.errors.email);
});

test("POST instructors champs manquants -> 422", async () => {
  const { status, body } = await appeler("POST", "/instructors", { name: "X" });
  assert.equal(status, 422);
  assert.ok(body.errors.email && body.errors.specialty);
});

// ---------- Students ----------
test("GET students sans token -> 401", async () => {
  const { status } = await appeler("GET", "/students", null, false);
  assert.equal(status, 401);
});

test("GET students -> 200, 4 étudiants et meta", async () => {
  const { status, body } = await appeler("GET", "/students");
  assert.equal(status, 200);
  assert.equal(body.data.length, 4);
  assert.equal(body.meta.total, 4);
});

test("GET students pagination (per_page=2) -> 2 étudiants, 2 pages", async () => {
  const { body } = await appeler("GET", "/students?page=1&per_page=2");
  assert.equal(body.data.length, 2);
  assert.equal(body.meta.last_page, 2);
});

test("GET students filtre par nom -> Miora seulement", async () => {
  const { body } = await appeler("GET", "/students?name=miora");
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0].name, "Miora Rabary");
});

test("POST students -> 201", async () => {
  const { status } = await appeler("POST", "/students", { name: "Lova", email: "lova@etu.mg" });
  assert.equal(status, 201);
});

test("POST students invalide -> 422", async () => {
  const { status, body } = await appeler("POST", "/students", { name: "", email: "abc" });
  assert.equal(status, 422);
  assert.ok(body.errors.name && body.errors.email);
});

test("GET students/1 -> 200 avec ses inscriptions", async () => {
  const { status, body } = await appeler("GET", "/students/1");
  assert.equal(status, 200);
  assert.equal(body.data.enrollments.length, 2);
  assert.ok(body.data.enrollments[0].course.title);
});

test("GET students/999 -> 404", async () => {
  const { status } = await appeler("GET", "/students/999");
  assert.equal(status, 404);
});

test("PUT students/1 -> modifie le téléphone, garde le nom", async () => {
  const { status, body } = await appeler("PUT", "/students/1", { phone: "+261349999999" });
  assert.equal(status, 200);
  assert.equal(body.data.phone, "+261349999999");
  assert.equal(body.data.name, "Andry Rasoa");
});

test("DELETE students/4 -> 204 sans corps, puis 404", async () => {
  const suppression = await appeler("DELETE", "/students/4");
  assert.equal(suppression.status, 204);
  assert.equal(suppression.body, null);

  const verification = await appeler("GET", "/students/4");
  assert.equal(verification.status, 404);
});

// ---------- Courses ----------
test("Liste publique des courses -> 200, 5 cours", async () => {
  const { status, body } = await appeler("GET", "/courses", null, false);
  assert.equal(status, 200);
  assert.equal(body.data.length, 5);
  assert.equal(body.meta.total, 5);
  assert.ok(body.data[0].instructor.name);
});

test("Filtre courses par formateur 2 -> 2 cours", async () => {
  const { status, body } = await appeler("GET", "/courses?instructor_id=2", null, false);
  assert.equal(status, 200);
  assert.equal(body.data.length, 2);
});

test("Tri courses prix croissant -> premier prix 45000", async () => {
  const { body } = await appeler("GET", "/courses?sort=price&direction=asc", null, false);
  assert.equal(Number(body.data[0].price), 45000);
});

test("Tri courses prix décroissant -> premier prix 90000", async () => {
  const { body } = await appeler("GET", "/courses?sort=price&direction=desc", null, false);
  assert.equal(Number(body.data[0].price), 90000);
});

test("Pagination courses per_page=2 -> 2 cours, 3 pages", async () => {
  const { body } = await appeler("GET", "/courses?page=1&per_page=2", null, false);
  assert.equal(body.data.length, 2);
  assert.equal(body.meta.last_page, 3);
});

test("GET course/1 -> formateur et nombre d'inscriptions", async () => {
  const { status, body } = await appeler("GET", "/courses/1", null, false);
  assert.equal(status, 200);
  assert.equal(body.data.instructor.name, "Rakoto Jean");
  assert.equal(body.data.enrollments_count, 2);
});

test("GET course/999 -> 404", async () => {
  const { status } = await appeler("GET", "/courses/999", null, false);
  assert.equal(status, 404);
});

test("POST course sans token -> 401", async () => {
  const { status } = await appeler("POST", "/courses", {
    title: "Cours interdit",
    price: 50000,
    duration_hours: 10,
    instructor_id: 1,
  }, false);
  assert.equal(status, 401);
});

test("POST course valide -> 201", async () => {
  const { status, body } = await appeler("POST", "/courses", {
    title: "Cours Test",
    description: "Description test",
    price: 55000,
    duration_hours: 12,
    instructor_id: 1,
  });
  assert.equal(status, 201);
  assert.ok(body.data.id);
});

test("POST course invalide -> 422", async () => {
  const { status, body } = await appeler("POST", "/courses", {
    title: "Cours invalide",
    price: -5,
    duration_hours: 10,
  });
  assert.equal(status, 422);
  assert.ok(body.errors.price && body.errors.instructor_id);
});

test("POST course avec formateur 999 -> 422", async () => {
  const { status, body } = await appeler("POST", "/courses", {
    title: "Cours inexistant",
    price: 50000,
    duration_hours: 10,
    instructor_id: 999,
  });
  assert.equal(status, 422);
  assert.ok(body.errors.instructor_id);
});

test("PUT course/2 -> modifie le prix seulement", async () => {
  const { status, body } = await appeler("PUT", "/courses/2", { price: 85000 });
  assert.equal(status, 200);
  assert.equal(Number(body.data.price), 85000);
  assert.equal(body.data.title, "API REST avec Node.js");
});

test("DELETE course/1 avec inscriptions actives -> 409", async () => {
  const { status, body } = await appeler("DELETE", "/courses/1");
  assert.equal(status, 409);
  assert.ok(body.message.includes("1"));
});

test("DELETE course/5 sans inscription -> 204", async () => {
  const { status, body } = await appeler("DELETE", "/courses/5");
  assert.equal(status, 204);
  assert.equal(body, null);
});

// ---------- Enrollments ----------
test("GET enrollments sans token -> 401", async () => {
  const { status } = await appeler("GET", "/enrollments", null, false);
  assert.equal(status, 401);
});

test("GET enrollments avec token -> 200 et 5 inscriptions", async () => {
  const { status, body } = await appeler("GET", "/enrollments");
  assert.equal(status, 200);
  assert.equal(body.meta.total, 5);
});

test("Filtre enrollments status=active -> 2 actifs", async () => {
  const { status, body } = await appeler("GET", "/enrollments?status=active");
  assert.equal(status, 200);
  assert.equal(body.data.length, 2);
  assert.ok(body.data.every((item) => item.status === "active"));
});

test("Filtre enrollments payment_status=unpaid -> 2 impayées", async () => {
  const { status, body } = await appeler("GET", "/enrollments?payment_status=unpaid");
  assert.equal(status, 200);
  assert.equal(body.data.length, 2);
});

test("Filtre enrollments status invalide -> 422", async () => {
  const { status, body } = await appeler("GET", "/enrollments?status=invalide");
  assert.equal(status, 422);
  assert.ok(body.errors.status);
});

test("POST enrollment student 3 course 3 -> 201 pending unpaid", async () => {
  const { status, body } = await appeler("POST", "/enrollments", {
    student_id: 3,
    course_id: 3,
  });
  assert.equal(status, 201);
  assert.equal(body.data.status, "pending");
  assert.equal(body.data.payment_status, "unpaid");
});

test("POST enrollment en double -> 409", async () => {
  const { status, body } = await appeler("POST", "/enrollments", {
    student_id: 3,
    course_id: 3,
  });
  assert.equal(status, 409);
  assert.equal(body.message, "Cet étudiant est déjà inscrit à ce cours");
});

test("POST enrollment avec étudiant 999 -> 404", async () => {
  const { status } = await appeler("POST", "/enrollments", {
    student_id: 999,
    course_id: 1,
  });
  assert.equal(status, 404);
});

test("POST enrollment avec cours 999 -> 404", async () => {
  const { status } = await appeler("POST", "/enrollments", {
    student_id: 1,
    course_id: 999,
  });
  assert.equal(status, 404);
});

test("POST enrollment sans champs -> 422", async () => {
  const { status, body } = await appeler("POST", "/enrollments", {});
  assert.equal(status, 422);
  assert.ok(body.errors.student_id && body.errors.course_id);
});

test("PATCH enrollment/2 complete -> completed", async () => {
  const { status, body } = await appeler("PATCH", "/enrollments/2/complete");
  assert.equal(status, 200);
  assert.equal(body.data.status, "completed");
});

test("PATCH enrollment/999 complete -> 404", async () => {
  const { status } = await appeler("PATCH", "/enrollments/999/complete");
  assert.equal(status, 404);
});

// ---------- Documentation Swagger ----------
test("GET /api/docs -> 200", async () => {
  const res = await fetch(`http://localhost:${server.address().port}/api/docs`);
  assert.equal(res.status, 200);
});

test("Page Swagger -> contient Swagger UI", async () => {
  const res = await fetch(`http://localhost:${server.address().port}/api/docs`);
  const texte = await res.text();
  assert.ok(texte.includes("Swagger UI"));
});

test("Documentation OpenAPI JSON -> accessible", async () => {
  const res = await fetch(`http://localhost:${server.address().port}/api/docs/openapi.json`);
  assert.equal(res.status, 200);
  const spec = await res.json();
  assert.equal(spec.openapi, "3.0.3");
});

test("Documentation -> chemins des ressources principales", async () => {
  const res = await fetch(`http://localhost:${server.address().port}/api/docs/openapi.json`);
  const spec = await res.json();
  assert.ok(spec.paths["/api/v1/auth/login"]);
  assert.ok(spec.paths["/api/v1/instructors"]);
  assert.ok(spec.paths["/api/v1/students"]);
  assert.ok(spec.paths["/api/v1/courses"]);
  assert.ok(spec.paths["/api/v1/enrollments"]);
});

test("Documentation -> sécurité BearerAuth présente", async () => {
  const res = await fetch(`http://localhost:${server.address().port}/api/docs/openapi.json`);
  const spec = await res.json();
  assert.equal(spec.components.securitySchemes.BearerAuth.scheme, "bearer");
});

test("Documentation -> schémas obligatoires présents", async () => {
  const res = await fetch(`http://localhost:${server.address().port}/api/docs/openapi.json`);
  const spec = await res.json();
  assert.ok(spec.components.schemas.Student);
  assert.ok(spec.components.schemas.Course);
  assert.ok(spec.components.schemas.Instructor);
  assert.ok(spec.components.schemas.Enrollment);
  assert.ok(spec.components.schemas.ErrorResponse);
});

// ---------- Intelligence artificielle ----------
test("Génération description cours 999 -> 404", async () => {
  const { status } = await appeler("POST", "/courses/999/generate-description");
  assert.equal(status, 404);
});

test("Récupération description cours 999 -> 404", async () => {
  const { status } = await appeler("GET", "/courses/999/description", null, false);
  assert.equal(status, 404);
});

test("Cours 1 -> description enregistrée puis retournée", async () => {
  const modification = await appeler("PUT", "/courses/1", {
    description: "Une description déjà enregistrée.",
  });
  assert.equal(modification.status, 200);

  mockAiCalls = 0;
  const generation = await appeler("POST", "/courses/1/generate-description");
  assert.equal(generation.status, 200);
  assert.equal(generation.body.data.description, "Une description déjà enregistrée.");
  assert.equal(mockAiCalls, 0);

  const recuperation = await appeler("GET", "/courses/1/description", null, false);
  assert.equal(recuperation.status, 200);
  assert.equal(recuperation.body.data.description, "Une description déjà enregistrée.");
});

test("Cours 2 sans description -> génération simulée enregistrée", async () => {
  const { status, body } = await appeler("POST", "/courses/2/generate-description");
  assert.equal(status, 200);
  assert.ok(body.data.description);

  const recuperation = await appeler("GET", "/courses/2/description", null, false);
  assert.equal(recuperation.status, 200);
  assert.equal(recuperation.body.data.description, body.data.description);
});

test("Fournisseur IA indisponible -> 503", async () => {
  process.env.OPENAI_BASE_URL = "http://127.0.0.1:1/v1";

  const { status, body } = await appeler("POST", "/courses/3/generate-description");
  assert.equal(status, 503);
  assert.equal(body.message, "Fournisseur IA indisponible");

  process.env.OPENAI_BASE_URL = mockAiBaseUrl;
});

test("Cours sans description -> réponse explicite", async () => {
  const { status, body } = await appeler("GET", "/courses/4/description", null, false);
  assert.equal(status, 200);
  assert.equal(body.data.available, false);
  assert.equal(body.data.description, null);
  assert.equal(body.message, "Description non disponible");
});

test("Documentation -> endpoints IA présents", async () => {
  const res = await fetch(`http://localhost:${server.address().port}/api/docs/openapi.json`);
  const spec = await res.json();
  assert.ok(spec.paths["/api/v1/courses/{id}/generate-description"]);
  assert.ok(spec.paths["/api/v1/courses/{id}/description"]);
});

// ---------- Webhook de paiement ----------
test("Webhook paiement signé -> inscription 3 active et payée", async () => {
  const payload = JSON.stringify({
    event: "payment.succeeded",
    data: {
      enrollment_id: 3,
      amount: 5000,
      currency: "eur",
      paid_at: "2026-12-15T10:00:00Z",
    },
  });

  const signature = creerSignature(payload);
  const reponse = await appelerWebhook(payload, signature);
  assert.equal(reponse.status, 200);
  assert.equal(reponse.body.success, true);
  assert.equal(reponse.body.received, true);

  const enrollment = await Enrollment.findByPk(3);
  assert.equal(enrollment.payment_status, "paid");
  assert.equal(enrollment.status, "active");
});

test("Webhook sans signature -> 401", async () => {
  const payload = JSON.stringify({
    event: "payment.succeeded",
    data: { enrollment_id: 3 },
  });
  const reponse = await appelerWebhook(payload, null);
  assert.equal(reponse.status, 401);
  assert.equal(reponse.body.message, "Signature invalide");
});

test("Webhook avec signature incorrecte -> 401", async () => {
  const payload = JSON.stringify({
    event: "payment.succeeded",
    data: { enrollment_id: 3 },
  });
  const reponse = await appelerWebhook(payload, "sha256=signature_incorrecte");
  assert.equal(reponse.status, 401);
  assert.equal(reponse.body.message, "Signature invalide");
});

test("Webhook avec inscription inexistante -> 404", async () => {
  const payload = JSON.stringify({
    event: "payment.succeeded",
    data: { enrollment_id: 999 },
  });
  const signature = creerSignature(payload);
  const reponse = await appelerWebhook(payload, signature);
  assert.equal(reponse.status, 404);
  assert.equal(reponse.body.message, "Inscription introuvable");
});

test("Webhook avec événement inconnu -> 200 sans modification", async () => {
  const enrollmentAvant = await Enrollment.findByPk(2);
  const statusAvant = enrollmentAvant.status;
  const paiementAvant = enrollmentAvant.payment_status;

  const payload = JSON.stringify({
    event: "invoice.created",
    data: { enrollment_id: 2 },
  });
  const signature = creerSignature(payload);
  const reponse = await appelerWebhook(payload, signature);
  assert.equal(reponse.status, 200);
  assert.equal(reponse.body.received, true);
  assert.equal(reponse.body.ignored, true);

  const enrollmentApres = await Enrollment.findByPk(2);
  assert.equal(enrollmentApres.status, statusAvant);
  assert.equal(enrollmentApres.payment_status, paiementAvant);
});

test("Webhook avec JSON normal des autres routes reste valide", async () => {
  const reponse = await appeler(
    "POST",
    "/auth/login",
    { email: "admin@ecole.mg", password: "Password123!" },
    false
  );
  assert.equal(reponse.status, 200);
});