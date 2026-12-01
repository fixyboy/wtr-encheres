// La connexion socket.io du navigateur : une seule pour toute l'application.
// Même adresse que la page, donc le cookie de connexion suit tout seul.
// À utiliser uniquement dans des composants client ("use client").
import { io, type Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "@/shared/events";

export type AppClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppClientSocket | null = null;

export function getSocket(): AppClientSocket {
  socket ??= io({ autoConnect: false });
  return socket;
}
