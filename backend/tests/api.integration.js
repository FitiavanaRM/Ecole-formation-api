import "dotenv/config";
import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import sequelize from "../src/config/database.js";

let server;
let baseUrl;
let token;

// Démarre l'API sur un port libre choisi automatiquement
before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://localhost:${server.address().port}/api/v1`;
});

// Arrête proprement le serveur et la connexion MySQL
after(async () => {
  server.closeAllConnections();
  server.close();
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