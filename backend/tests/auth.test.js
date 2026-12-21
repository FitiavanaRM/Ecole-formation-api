import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { authenticate } from "../src/middlewares/auth.js";

process.env.JWT_SECRET = "secret_de_test";

// Faux objet "res" qui garde le code et le corps renvoyés
function fakeRes() {
  return {
    statusCode: null,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("authenticate : refuse une requête sans token (401)", () => {
  const res = fakeRes();
  authenticate({ headers: {} }, res, () => assert.fail("next ne doit pas être appelé"));
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
});

test("authenticate : refuse un token invalide (401)", () => {
  const res = fakeRes();
  authenticate({ headers: { authorization: "Bearer faux.token.ici" } }, res, () => assert.fail());
  assert.equal(res.statusCode, 401);
});

test("authenticate : accepte un token valide et remplit req.user", () => {
  const token = jwt.sign({ id: 1, email: "admin@ecole.mg" }, "secret_de_test", { expiresIn: "1h" });
  const req = { headers: { authorization: `Bearer ${token}` } };
  let nextAppele = false;

  authenticate(req, fakeRes(), () => { nextAppele = true; });

  assert.equal(nextAppele, true);
  assert.equal(req.user.email, "admin@ecole.mg");
});