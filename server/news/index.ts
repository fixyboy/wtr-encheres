// Aimé · US06 — Fil d'actualités (REST + SSE)
// Front : formulaire de publication côté admin, fil d'actualités côté enchérisseur.
// Back  : API de publication et de consultation ; chaque nouvelle annonce est diffusée en direct.
// Le modèle News existe déjà (prisma/schema.prisma) avec 2 actus de test.
//
// Routes prévues :
//   GET  /api/news        les actus existantes
//   POST /api/news        publier (admin) → newsChannel.broadcast("news", …)
//   GET  /sse/news        le flux en direct (événement SSE « news »)
import { Router } from "express";
import { Channel } from "../lib/sse-hub";

export const newsApi = Router();
export const newsSse = Router();

/** Tous les lecteurs du fil d'actus. */
export const newsChannel = new Channel();
