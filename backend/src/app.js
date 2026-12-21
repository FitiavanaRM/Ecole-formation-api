import express from "express";
import routes from "./routes/index.js";
import { authenticate } from "./middlewares/auth.js";
import { sendSuccess } from "./utils/response.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// Permet de lire le JSON envoyé dans le corps des requêtes
app.use(express.json());

// Route de test
app.get("/", (req, res) => {
  res.json({ success: true, message: "API École de Formation opérationnelle" });
});

// Toutes les routes de l'API commencent par /api/v1
app.use("/api/v1", routes);

// sert uniquement à tester le middleware
app.get("/api/v1/test-protege", authenticate, (req, res) => {
  sendSuccess(res, req.user, "Accès autorisé");
});

app.use(notFound);
app.use(errorHandler);

export default app;