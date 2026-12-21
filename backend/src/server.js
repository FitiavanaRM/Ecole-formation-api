import "dotenv/config";
import app from "./app.js";
import sequelize from "./config/database.js";

const PORT = process.env.PORT || 3000;

try {
  // On vérifie MySQL avant de démarrer le serveur
  await sequelize.authenticate();
  console.log("Connexion à MySQL réussie");
  app.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
  });
} catch (error) {
  console.error("Impossible de se connecter à MySQL :", error.message);
  process.exit(1);
}