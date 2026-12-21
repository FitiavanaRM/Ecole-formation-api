import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { sendSuccess, sendError } from "../utils/response.js";

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // On cherche l'utilisateur par son email
    const user = await User.findOne({ where: { email } });

    // On compare le mot de passe saisi avec le hash enregistré
    const passwordOk = user ? await bcrypt.compare(password, user.password) : false;

    // on ne révèle pas si l'email existe
    if (!passwordOk) {
      return sendError(res, 401, "Email ou mot de passe incorrect");
    }

    // On génère le token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
    );

    // On renvoie le token et les infos de l'utilisateur
    return sendSuccess(
      res,
      {
        token,
        token_type: "Bearer",
        user: { id: user.id, name: user.name, email: user.email },
      },
      "Connexion réussie"
    );
  } catch (error) {
    next(error);
  }
}