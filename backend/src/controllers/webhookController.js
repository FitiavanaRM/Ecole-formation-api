import crypto from "crypto";
import { Enrollment } from "../models/index.js";
import { sendError } from "../utils/response.js";

// Vérifie le HMAC puis met à jour l'inscription si le paiement est réussi
export async function handlePaymentWebhook(req, res, next) {
  try {
    const secret = process.env.WEBHOOK_SECRET;
    if (!secret) {
      return sendError(res, 500, "Configuration du webhook manquante");
    }

    const signatureReceived = req.headers["x-webhook-signature"];
    if (!signatureReceived) {
      return sendError(res, 401, "Signature invalide");
    }

    const rawBody = req.rawBody;
    if (!rawBody) {
      return sendError(res, 400, "Corps JSON invalide");
    }

    const signatureCalculated =
      "sha256=" +
      crypto
        .createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex");

    const receivedBuffer = Buffer.from(String(signatureReceived));
    const calculatedBuffer = Buffer.from(signatureCalculated);

    let signatureValid = false;
    if (receivedBuffer.length === calculatedBuffer.length) {
      signatureValid = crypto.timingSafeEqual(receivedBuffer, calculatedBuffer);
    }

    if (!signatureValid) {
      return sendError(res, 401, "Signature invalide");
    }

    let payload;
    try {
      payload = JSON.parse(rawBody.toString("utf8"));
    } catch (error) {
      return sendError(res, 400, "Corps JSON invalide");
    }

    if (!payload || typeof payload !== "object" || !payload.event) {
      return sendError(res, 400, "Payload invalide");
    }

    if (payload.event !== "payment.succeeded") {
      return res.status(200).json({
        success: true,
        received: true,
        ignored: true,
      });
    }

    const enrollmentId = payload.data?.enrollment_id;
    if (
      enrollmentId === undefined ||
      !Number.isInteger(Number(enrollmentId)) ||
      Number(enrollmentId) < 1
    ) {
      return sendError(res, 400, "enrollment_id invalide");
    }

    const enrollment = await Enrollment.findByPk(Number(enrollmentId));
    if (!enrollment) {
      return sendError(res, 404, "Inscription introuvable");
    }

    enrollment.payment_status = "paid";
    enrollment.status = "active";
    await enrollment.save();

    return res.status(200).json({
      success: true,
      received: true,
    });
  } catch (error) {
    next(error);
  }
}
