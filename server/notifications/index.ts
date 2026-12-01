// Fouad · US16 — Notifications en temps réel (SSE)
// Front : interface de notifications, visible sur toutes les pages (« Vous avez été surenchéri »,
//         « Vous avez remporté le lot »). Elle vit dans app/layout.tsx pour rester ouverte d'une page à l'autre.
// Back  : à partir des événements du moteur d'enchères (Joel), trouver les destinataires et leur envoyer
//         des notifications SSE personnalisées.
//
// Route prévue : GET /sse/me (le flux de l'utilisateur connecté ; besoin de la connexion d'Aimé · US01).
import { Router } from "express";
import type { SseEvents } from "../../shared/events";
import { Channel } from "../lib/sse-hub";

export const notificationsSse = Router();

/** Un groupe par utilisateur : tous ses onglets ouverts. Rempli par la route /sse/me (à faire). */
const userChannels = new Map<number, Channel>();

/**
 * Point de contact entre les modules : prévenir un utilisateur sur tous ses onglets.
 * Exemple (Joel, à la fin d'une offre) : notify(ancienMeilleurEnchérisseur, "outbid", { lotId, title, amount })
 */
export function notify<E extends keyof SseEvents>(userId: number, event: E, data: SseEvents[E]) {
  userChannels.get(userId)?.broadcast(event, data);
}
