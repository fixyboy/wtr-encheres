// Aimé · US01 — Authentification et gestion des rôles (REST)
// Front : pages d'inscription et de connexion ; session, déconnexion, redirection selon le rôle.
// Back  : API d'authentification, mots de passe sécurisés (bcrypt), permissions USER et ADMIN.
//
// Prévu (docs/PROJET.md §3) : un JWT dans un cookie httpOnly, lu par
//   - un middleware Express (routes /api et /sse),
//   - un middleware socket.io (io.use, dans server/socket.ts) qui remplit socket.data.user (US02).
// Le modèle User existe déjà (prisma/schema.prisma) et les comptes de test aussi (prisma/seed.ts).
//
// Routes prévues : POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me
import { Router } from "express";

export const authApi = Router();
