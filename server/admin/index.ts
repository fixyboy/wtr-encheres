// Fouad · US12 à US15 — L'espace administrateur
//   US12 Espace admin (REST) : layout, menu et pages réservées au commissaire-priseur, protégées par les
//        permissions du module d'authentification (Aimé · US01).
//   US13 Tableau de bord (REST) : données initiales des ventes (prix, statuts, participants) et des salons.
//   US14 Tableau de bord en direct (SSE) : diffuser les changements de prix, de statut et de participants
//        à partir des événements des autres modules (offres de Joel, présence d'Aimé).
//   US15 Modération (WebSocket) : exclure un enchérisseur d'un salon, diffuser son exclusion, bloquer ses
//        interactions et son retour (table Ban).
//
// Routes et événements prévus :
//   GET  /api/admin/dashboard   données initiales (US13)
//   GET  /sse/admin             flux du tableau de bord, événement SSE « stats » (US14)
//   socket.io : mod:kick (client → serveur), room:kicked (serveur → client exclu) (US15)
import { Router } from "express";
import { Channel } from "../lib/sse-hub";
import type { AppSocket, IO } from "../socket";

export const adminApi = Router();
export const adminSse = Router();

/** Les admins qui regardent le tableau de bord. */
export const dashboardChannel = new Channel();

export function registerModerationHandlers(_io: IO, _socket: AppSocket) {
  // À faire (Fouad · US15).
}
