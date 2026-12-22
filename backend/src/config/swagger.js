import swaggerJsdoc from "swagger-jsdoc";

const swaggerDefinition = {
  openapi: "3.0.3",
  info: {
    title: "API REST - Gestion d'une école de formation",
    version: "1.0.0",
    description: "Documentation interactive de l'API de gestion des cours, étudiants, formateurs et inscriptions.",
  },
  servers: [{ url: "http://localhost:3000" }],
  tags: [
    { name: "Authentification" },
    { name: "Instructors" },
    { name: "Students" },
    { name: "Courses" },
    { name: "Enrollments" },
    { name: "Webhooks" },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Saisir: Bearer votre_token",
      },
    },
    schemas: {
      Student: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Andry Rasoa" },
          email: { type: "string", example: "andry.rasoa@etu.mg" },
          phone: { type: "string", example: "+261340000001" },
          enrolled_at: { type: "string", format: "date-time" },
        },
      },
      Course: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          title: { type: "string", example: "Introduction à JavaScript" },
          description: { type: "string", nullable: true },
          price: { type: "number", example: 50000 },
          duration_hours: { type: "integer", example: 20 },
          instructor_id: { type: "integer", example: 1 },
        },
      },
      Instructor: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Rakoto Jean" },
          email: { type: "string", example: "jean.rakoto@ecole.mg" },
          specialty: { type: "string", example: "Développement web" },
        },
      },
      Enrollment: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          student_id: { type: "integer", example: 1 },
          course_id: { type: "integer", example: 1 },
          status: { type: "string", enum: ["pending", "active", "completed"] },
          payment_status: { type: "string", enum: ["unpaid", "paid"] },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Erreur" },
          errors: { type: "object" },
        },
      },
    },
  },
  paths: {
    "/api/v1/auth/login": {
      post: {
        tags: ["Authentification"],
        summary: "Connecter un utilisateur",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", required: ["email", "password"], properties: { email: { type: "string", example: "admin@ecole.mg" }, password: { type: "string", example: "Password123!" } } } } },
        },
        responses: {
          200: { description: "Connexion réussie" },
          401: { description: "Email ou mot de passe incorrect", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          422: { description: "Erreur de validation", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/api/v1/instructors": {
      get: {
        tags: ["Instructors"],
        summary: "Lister les formateurs",
        responses: { 200: { description: "Liste des formateurs" }, 500: { description: "Erreur serveur" } },
      },
      post: {
        tags: ["Instructors"],
        summary: "Créer un formateur",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["name", "email", "specialty"], properties: { name: { type: "string" }, email: { type: "string" }, specialty: { type: "string" } } } } } },
        responses: { 201: { description: "Formateur créé" }, 401: { description: "Token invalide" }, 422: { description: "Validation échouée" } },
      },
    },
    "/api/v1/students": {
      get: {
        tags: ["Students"],
        summary: "Lister les étudiants",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "per_page", in: "query", schema: { type: "integer", default: 15 } },
          { name: "name", in: "query", schema: { type: "string" } },
        ],
        responses: { 200: { description: "Liste paginée" }, 401: { description: "Token requis" } },
      },
      post: {
        tags: ["Students"],
        summary: "Créer un étudiant",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["name", "email"], properties: { name: { type: "string" }, email: { type: "string" }, phone: { type: "string" } } } } } },
        responses: { 201: { description: "Étudiant créé" }, 422: { description: "Validation échouée" } },
      },
    },
    "/api/v1/students/{id}": {
      get: {
        tags: ["Students"],
        summary: "Voir un étudiant",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Détails de l'étudiant" }, 404: { description: "Étudiant introuvable" } },
      },
      put: {
        tags: ["Students"],
        summary: "Modifier un étudiant",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { name: { type: "string" }, email: { type: "string" }, phone: { type: "string" } } } } } },
        responses: { 200: { description: "Étudiant modifié" }, 404: { description: "Étudiant introuvable" }, 422: { description: "Validation échouée" } },
      },
      delete: {
        tags: ["Students"],
        summary: "Supprimer un étudiant",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 204: { description: "Étudiant supprimé" }, 404: { description: "Étudiant introuvable" } },
      },
    },
    "/api/v1/courses": {
      get: {
        tags: ["Courses"],
        summary: "Lister les cours",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "per_page", in: "query", schema: { type: "integer", default: 15 } },
          { name: "instructor_id", in: "query", schema: { type: "integer" } },
          { name: "sort", in: "query", schema: { type: "string", enum: ["price", "title", "duration_hours", "created_at", "id"] } },
          { name: "direction", in: "query", schema: { type: "string", enum: ["asc", "desc"] } },
        ],
        responses: { 200: { description: "Liste paginée" } },
      },
      post: {
        tags: ["Courses"],
        summary: "Créer un cours",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["title", "price", "duration_hours", "instructor_id"], properties: { title: { type: "string" }, description: { type: "string" }, price: { type: "number" }, duration_hours: { type: "integer" }, instructor_id: { type: "integer" } } } } } },
        responses: { 201: { description: "Cours créé" }, 401: { description: "Token requis" }, 422: { description: "Validation échouée" } },
      },
    },
    "/api/v1/courses/{id}": {
      get: {
        tags: ["Courses"],
        summary: "Voir un cours",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Détails du cours" }, 404: { description: "Cours introuvable" } },
      },
      put: {
        tags: ["Courses"],
        summary: "Modifier un cours",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: { content: { "application/json": { schema: { type: "object", properties: { title: { type: "string" }, description: { type: "string" }, price: { type: "number" }, duration_hours: { type: "integer" }, instructor_id: { type: "integer" } } } } } },
        responses: { 200: { description: "Cours modifié" }, 404: { description: "Cours introuvable" }, 422: { description: "Validation échouée" } },
      },
      delete: {
        tags: ["Courses"],
        summary: "Supprimer un cours",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 204: { description: "Cours supprimé" }, 404: { description: "Cours introuvable" }, 409: { description: "Cours ayant des inscriptions actives" } },
      },
    },
    "/api/v1/courses/{id}/generate-description": {
      post: {
        tags: ["Courses"],
        summary: "Générer la description IA d'un cours",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Description existante ou générée" },
          404: { description: "Cours introuvable" },
          503: { description: "Configuration IA manquante ou fournisseur indisponible" },
        },
      },
    },
    "/api/v1/courses/{id}/description": {
      get: {
        tags: ["Courses"],
        summary: "Récupérer la description enregistrée d'un cours",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Description disponible ou non disponible" },
          404: { description: "Cours introuvable" },
        },
      },
    },
    "/api/v1/webhooks/payment": {
      post: {
        tags: ["Webhooks"],
        summary: "Recevoir une confirmation de paiement",
        description: "Route publique protégée par une signature HMAC-SHA256 dans l'en-tête X-Webhook-Signature.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["event", "data"],
                properties: {
                  event: { type: "string", example: "payment.succeeded" },
                  data: {
                    type: "object",
                    properties: {
                      enrollment_id: { type: "integer", example: 3 },
                      amount: { type: "number", example: 5000 },
                      currency: { type: "string", example: "eur" },
                      paid_at: { type: "string", example: "2026-12-15T10:00:00Z" },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Paiement reçu" },
          400: { description: "Payload JSON ou enrollment_id invalide" },
          401: { description: "Signature absente ou incorrecte" },
          404: { description: "Inscription introuvable" },
          500: { description: "Configuration du webhook manquante" },
        },
      },
    },
    "/api/v1/enrollments": {
      get: {
        tags: ["Enrollments"],
        summary: "Lister les inscriptions",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "per_page", in: "query", schema: { type: "integer", default: 15 } },
          { name: "status", in: "query", schema: { type: "string", enum: ["pending", "active", "completed"] } },
          { name: "payment_status", in: "query", schema: { type: "string", enum: ["unpaid", "paid"] } },
        ],
        responses: { 200: { description: "Liste paginée" }, 401: { description: "Token requis" }, 422: { description: "Filtre invalide" } },
      },
      post: {
        tags: ["Enrollments"],
        summary: "Créer une inscription",
        security: [{ BearerAuth: [] }],
        requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["student_id", "course_id"], properties: { student_id: { type: "integer" }, course_id: { type: "integer" } } } } } },
        responses: { 201: { description: "Inscription créée" }, 404: { description: "Étudiant ou cours introuvable" }, 409: { description: "Inscription déjà existante" }, 422: { description: "Validation échouée" } },
      },
    },
    "/api/v1/enrollments/{id}/complete": {
      patch: {
        tags: ["Enrollments"],
        summary: "Terminer une inscription",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Inscription terminée" }, 404: { description: "Inscription introuvable" } },
      },
    },
  },
};

export const swaggerSpec = swaggerJsdoc({
  swaggerDefinition,
  apis: [],
});
