import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, SocketData } from "../shared/events";
import { registerRoomHandlers,registerPresence  } from "./rooms";
import { registerAuctionHandlers, setAuctionServer } from "./auction";
import { registerModerationHandlers } from "./admin";
import { getSessionUser } from "./auth";

export type IO = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;
export type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;

export function createSocketServer(httpServer: HttpServer): IO {
  const io: IO = new Server(httpServer, {
    destroyUpgrade: false,
  });
  setAuctionServer(io);

  io.use(async (socket, next) => {
    try {
      const user = await getSessionUser(socket.request.headers.cookie);

      if (!user) {
        return next(new Error("Connectez-vous d'abord."));
      }

      socket.data.user = user;
      next();
    } catch {
      next(new Error("Impossible de vérifier la connexion."));
    }
  });
  registerPresence(io);
  io.on("connection", (socket) => {
    socket.on("system:ping", (ack) => ack({ serverTime: new Date().toISOString() }));

    registerRoomHandlers(io, socket);
    registerAuctionHandlers(io, socket); //    Joel  · US09-US11 lancement, offres, clôture
    registerModerationHandlers(io, socket); // Fouad · US15 exclusion d'un enchérisseur
  });

  return io;
}
