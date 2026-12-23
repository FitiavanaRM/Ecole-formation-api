# API REST - École de Formation

## Contexte

Ce projet est une API REST Express.js pour gérer les étudiants, les formateurs, les cours, les inscriptions, l'authentification JWT, la génération de descriptions par IA et la confirmation des paiements par webhook.

## Technologies

- Node.js avec Express.js
- MySQL avec Sequelize
- JSON Web Token (`jsonwebtoken`) et mots de passe hachés avec `bcryptjs`
- Swagger/OpenAPI 3
- SDK OpenAI compatible
- Postman

## Installation et lancement (5 étapes)

1. Ouvrir un terminal dans le dossier `backend` et installer les dépendances :
   ```bash
   npm install
   ```
2. Créer une base MySQL vide nommée `ecole_formation`, puis copier `.env.example` vers `.env`.
3. Dans `.env`, renseigner `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` et `WEBHOOK_SECRET`.
4. Créer les tables puis charger les données de démonstration :
   ```bash
   npm run migrate
   npm run seed
   ```
5. Démarrer l'API :
   ```bash
   npm start
   ```

L'API écoute par défaut sur `http://localhost:3000`.

## Accès à Swagger

Ouvrir `http://localhost:3000/api/docs`.

La spécification téléchargeable est disponible à `http://localhost:3000/api/docs/openapi.json` et dans `backend/openapi.yaml`.

## Compte de test

- Email : `admin@ecole.mg`
- Mot de passe : `Password123!`

Le mot de passe du compte est haché dans la base MySQL par le seeder.

## Configuration IA

Définir dans `.env` :

- `OPENAI_API_KEY`
- `OPENAI_BASE_URL`
- `OPENAI_MODEL`

La logique peut utiliser tout fournisseur compatible OpenAI. Aucun secret réel ne doit être placé dans le code ou `.env.example`.

Endpoints IA :

- `POST /api/v1/courses/{id}/generate-description` (JWT requis)
- `GET /api/v1/courses/{id}/description` (public)

## Configuration du webhook

Définir `WEBHOOK_SECRET=secret_examen_2027` dans `.env`. Envoyer la signature HMAC-SHA256 du corps brut dans `X-Webhook-Signature`, avec le préfixe `sha256=`.

Endpoint : `POST /api/v1/webhooks/payment`.

## Tests

Tests unitaires :

```bash
npm test
```

Seed de la base puis tests d'intégration API :

```bash
npm run test:api
```

## Utilisation de Postman

1. Importer `postman/collection_ecole_HerifitiavanaRotsyNomena.json`.
2. Importer `postman/env_dev_HerifitiavanaRotsyNomena.json`.
3. Sélectionner l'environnement `Ecole Formation - Local`.
4. Exécuter d'abord la requête de connexion pour enregistrer automatiquement le JWT dans `{{token}}`.
5. Exécuter les dossiers dans l'ordre proposé : Authentification, Instructors, Students, Courses, Enrollments, IA, Webhooks, puis Nettoyage.
