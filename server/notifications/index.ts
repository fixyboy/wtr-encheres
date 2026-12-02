// Fouad · US16 — Notifications en temps réel (SSE)
// Front : components/notifications/notifications.tsx, monté dans app/layout.tsx pour rester ouvert sur toutes les pages
//         (« Vous avez été surenchéri », « Vous avez remporté le lot »).
// Back  : GET /sse/me ouvre le flux de l'utilisateur connecté ; notify() lui envoie une notification sur tous ses onglets.
//
// Points de contact :
//   - Aimé (US01) : son middleware met l'utilisateur connecté dans res.locals.user. Sans connexion : 401, pas de flux.
//   - Joel (US10, US11) : appeler notify() quand quelqu'un est surenchéri ou remporte un lot (exemples plus bas).
import { Router } from "express";
import type { PublicUser, SseEvents } from "../../shared/events";
import { Channel } from "../lib/sse-hub";

export const notificationsSse = Router();

/** Un groupe par utilisateur : tous ses onglets ouverts. */
const userChannels = new Map<number, Channel>();

notificationsSse.get("/", (_req, res) => {
  const user: PublicUser | undefined = res.locals.user;
  if (!user) {
    res.status(401).end(); // pas connecté : pas de notifications (sur une erreur, EventSource ne réessaie pas)
    return;
  }

  let channel = userChannels.get(user.id);
  if (!channel) {
    channel = new Channel();
    userChannels.set(user.id, channel);
  }
  channel.subscribe(res);
});

/**
 * Prévenir un utilisateur sur tous ses onglets. Exemples (Joel) :
 *   notify(ancienMeilleurEnchérisseur.id, "outbid", { lotId, title, amount })   // après une offre plus haute
 *   notify(gagnant.id, "won", { lotId, title, price })                            // à la clôture
 */
export function notify<E extends keyof SseEvents>(userId: number, event: E, data: SseEvents[E]) {
  userChannels.get(userId)?.broadcast(event, data);
}
