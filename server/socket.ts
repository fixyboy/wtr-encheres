// Socle — Le serveur socket.io (WebSocket), branché sur le serveur HTTP d'Express.
// Chaque module enregistre ses propres événements dans son dossier ; ce fichier ne fait que les brancher.
import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from "../shared/events";
import { registerRoomHandlers } from "./rooms";
import { registerAuctionHandlers } from "./auction";
import { registerModerationHandlers } from "./admin";

export type IO = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
export type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;

export function createSocketServer(httpServer: HttpServer): IO {
  const io: IO = new Server(httpServer, {
    // Par défaut, socket.io coupe toutes les autres connexions WebSocket du serveur.
    // En dev, Next.js en utilise une pour recharger la page : on la laisse passer (voir server/index.ts).
    destroyUpgrade: false,
  });

  // À venir (Aimé · US02) : un middleware io.use(...) qui lit le cookie de connexion et remplit socket.data.user.

  io.on("connection", (socket) => {
    // Démo du socle : le client envoie un ping, le serveur répond avec son heure (accusé de réception).
    socket.on("system:ping", (ack) => ack({ serverTime: new Date().toISOString() }));

    registerRoomHandlers(io, socket); //       Aimé  · US02-US05 salons, présence, chat, supervision
    registerAuctionHandlers(io, socket); //    Joel  · US09-US11 lancement, offres, clôture
    registerModerationHandlers(io, socket); // Fouad · US15 exclusion d'un enchérisseur
  });

  return io;
}
