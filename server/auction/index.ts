// Joel · US09 à US11 — Le moteur d'enchères (WebSocket)
//   US09 Lancement + compte à rebours : le serveur fixe l'échéance (endsAt) et la repousse de 30 s si une offre
//        valide arrive dans les 30 dernières secondes. Le chronomètre du navigateur se cale sur endsAt.
//   US10 Offres en direct : recevoir, valider (offres simultanées, trop basses, trop tardives), enregistrer,
//        diffuser à la salle ; l'auteur reçoit une confirmation ou un refus motivé (accusé de réception).
//   US11 Clôture : fermer automatiquement, désigner le gagnant, enregistrer le résultat, bloquer les offres.
//
// Événements (types dans shared/events.ts) :
//   client → serveur : bid:place (accusé de réception : { ok: true } ou { ok: false, reason })
//   serveur → client : bid:new, lot:closed
// Notifications SSE (Fouad · US16) : appeler notify() de server/notifications pour « outbid » et « won ».
import type { AppSocket, IO } from "../socket";

export function registerAuctionHandlers(_io: IO, _socket: AppSocket) {
  // À faire (Joel).
}
