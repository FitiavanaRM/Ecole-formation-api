import "dotenv/config";
import sequelize from "../config/database.js";
import "../models/index.js";

// supprime toutes les tables puis les recrée
const reset = process.argv.includes("--reset");

try {
  await sequelize.authenticate();
  console.log("Connexion à MySQL réussie");
  await sequelize.sync({ force: reset });
  console.log(reset ? "Tables supprimées puis recréées" : "Tables créées (si absentes)");
} catch (error) {
  console.error("Erreur :", error.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}