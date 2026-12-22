import express from "express";
import swaggerUi from "swagger-ui-express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import routes from "./routes/index.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";
import { swaggerSpec } from "./config/swagger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const openapiPath = path.join(__dirname, "..", "openapi.yaml");

const app = express();

// Le vérificateur conserve le corps brut du webhook avant le parsing JSON
app.use(
  express.json({
    verify: (req, res, rawBody) => {
      if (req.originalUrl === "/api/v1/webhooks/payment") {
        req.rawBody = rawBody;
      }
    },
  })
);

// Route de test
app.get("/", (req, res) => {
  res.json({ success: true, message: "API École de Formation opérationnelle" });
});

// Donne également la spécification OpenAPI au format JSON
app.get("/api/docs/openapi.json", (req, res) => {
  res.json(swaggerSpec);
});

// Permet de télécharger le fichier openapi.yaml complet
app.get("/api/docs/openapi.yaml", (req, res) => {
  res.type("text/yaml").send(fs.readFileSync(openapiPath, "utf8"));
});

// Documentation Swagger interactive
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Toutes les routes de l'API commencent par /api/v1
app.use("/api/v1", routes);

// Ces deux lignes doivent rester en DERNIER
app.use(notFound);
app.use(errorHandler);

export default app;