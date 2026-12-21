import express from "express";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// Permet de lire le JSON envoyé dans le corps des requêtes
app.use(express.json());

// Route de test
app.get("/", (req, res) => {
  res.json({ success: true, message: "API École de Formation opérationnelle" });
});

app.use(notFound);
app.use(errorHandler);

export default app;