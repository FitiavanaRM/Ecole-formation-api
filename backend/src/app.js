import express from "express";

const app = express();

// Permet de lire le JSON envoyé dans le corps des requêtes
app.use(express.json());

// Route de test temporaire (on la supprimera plus tard)
app.get("/", (req, res) => {
  res.json({ success: true, message: "API École de Formation opérationnelle" });
});

export default app;