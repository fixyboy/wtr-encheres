// Aimé · US02 à US05 — Les salons (WebSocket)
//   US02 Gestion des salons : rejoindre / quitter la salle d'un lot, connexions WebSocket authentifiées, accès contrôlé.
//   US03 Présence : liste et nombre d'enchérisseurs connectés, diffusée à chaque arrivée / départ.
//   US04 Chat en direct : recevoir, valider, enregistrer et diffuser les messages du salon.
//   US05 Supervision : le commissaire-priseur choisit un salon et voit ses participants en direct.
//
// Événements (types dans shared/events.ts) :
//   client → serveur : room:join, room:leave, chat:send (+ bonus chat:typing)
//   serveur → client : room:members, chat:message (+ bonus chat:typing)
// Salles socket.io : rooms.lot(id) pour la salle d'un lot, rooms.user(id) pour tous les onglets d'un utilisateur.
import type { AppSocket, IO } from "../socket";

export function registerRoomHandlers(_io: IO, _socket: AppSocket) {
  // À faire (Aimé).
}
