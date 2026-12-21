import test from "node:test";
import assert from "node:assert/strict";
import { validate } from "../src/utils/validator.js";
import { getPagination, buildMeta } from "../src/utils/pagination.js";

test("validate : champ obligatoire manquant", () => {
  const errors = validate({}, { name: ["required", "string"] });
  assert.ok(errors.name);
});

test("validate : email invalide", () => {
  const errors = validate({ email: "abc" }, { email: ["required", "email"] });
  assert.ok(errors.email);
});

test("validate : données correctes, aucune erreur", () => {
  const data = { name: "Andry", email: "andry@etu.mg", price: "5000" };
  const rules = { name: ["required", "string"], email: ["required", "email"], price: ["required", "positive"] };
  assert.deepEqual(validate(data, rules), {});
});

test("validate : champ optionnel vide est ignoré", () => {
  const errors = validate({}, { phone: ["string"] });
  assert.deepEqual(errors, {});
});

test("getPagination : valeurs par défaut", () => {
  assert.deepEqual(getPagination({}), { page: 1, perPage: 15, offset: 0 });
});

test("getPagination : page 2 avec 10 par page", () => {
  assert.deepEqual(getPagination({ page: "2", per_page: "10" }), { page: 2, perPage: 10, offset: 10 });
});

test("buildMeta : 24 éléments, 15 par page, soit 2 pages", () => {
  assert.deepEqual(buildMeta(24, 1, 15), { total: 24, current_page: 1, last_page: 2, per_page: 15 });
});