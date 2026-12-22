import { Router } from "express";
import { handlePaymentWebhook } from "../controllers/webhookController.js";

const router = Router();

// Route publique : aucune authentification JWT, seule la signature est vérifiée
router.post("/payment", handlePaymentWebhook);

export default router;
