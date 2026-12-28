import { Router, type NextFunction, type Request, type Response } from "express";
import { prisma } from "../db";
import { Channel, send } from "../lib/sse-hub";
import { rooms, type PublicUser, type SseEvents } from "../../shared/events";
import type { AppSocket, IO } from "../socket";

export const adminApi = Router();
export const adminSse = Router();

export const dashboardChannel = new Channel();

let io: IO | undefined;

export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  const user: PublicUser | undefined = res.locals.user;
  if (!user) return res.status(401).json({ error: "Connectez-vous d'abord." });
  if (user.role !== "ADMIN") return res.status(403).json({ error: "Réservé au commissaire-priseur." });
  next();
}

adminApi.use(requireAdmin);

adminApi.get("/check", (_req, res) => {
  res.json({ ok: true });
});

async function getStats(): Promise<SseEvents["stats"]> {
  const lots = await prisma.lot.findMany({ orderBy: { id: "asc" } });

  const sockets = io ? await io.fetchSockets() : [];

  return {
    connectedUsers: new Set(sockets.map((s) => s.data.user?.id ?? s.id)).size,
    lots: lots.map((lot) => {

      const bidders = new Map<number, PublicUser>();
      for (const s of sockets) {
        const user = s.data.user;
        if (user?.role === "USER" && s.rooms.has(rooms.lot(lot.id))) bidders.set(user.id, user);
      }
      return {
        id: lot.id,
        title: lot.title,
        status: lot.status,
        currentPrice: lot.currentPrice,
        endsAt: lot.endsAt?.toISOString() ?? null,
        bidders: [...bidders.values()],
      };
    }),
  };
}

adminApi.get("/dashboard", async (_req, res) => {
  res.json(await getStats());
});

adminSse.get("/", requireAdmin, async (_req, res) => {
  dashboardChannel.subscribe(res);

  send(res, "stats", await getStats());
});

export async function pushDashboard() {
  if (dashboardChannel.size === 0) return;
  try {
    dashboardChannel.broadcast("stats", await getStats());
  } catch (error) {
    console.error("Tableau de bord :", error);
  }
}

const BLOCKED_WHEN_BANNED = ["room:join", "chat:send", "bid:place"];

async function isBanned(lotId: unknown, userId: number) {
  if (typeof lotId !== "number") return false;
  const ban = await prisma.ban.findUnique({ where: { lotId_userId: { lotId, userId } } });
  return ban !== null;
}

export function registerModerationHandlers(server: IO, socket: AppSocket) {
  if (!io) {
    io = server;

    io.of("/").adapter.on("join-room", pushDashboard);
    io.of("/").adapter.on("leave-room", pushDashboard);
    void pushDashboard();
  }

  socket.on("mod:kick", async ({ lotId, userId }, ack) => {
    if (socket.data.user?.role !== "ADMIN") return ack({ ok: false, reason: "Réservé au commissaire-priseur." });

    try {

      await prisma.ban.upsert({ where: { lotId_userId: { lotId, userId } }, update: {}, create: { lotId, userId } });
    } catch {
      return ack({ ok: false, reason: "Lot ou enchérisseur introuvable." });
    }

    for (const s of await server.in(rooms.lot(lotId)).fetchSockets()) {
      if (s.data.user?.id === userId) {
        s.emit("room:kicked", { lotId });
        s.leave(rooms.lot(lotId));
      }
    }
    ack({ ok: true });
  });

  socket.use(([event, payload, ack], next) => {
    const user = socket.data.user;
    if (!user || !BLOCKED_WHEN_BANNED.includes(event)) return next();

    isBanned(payload?.lotId, user.id).then((banned) => {
      if (!banned) return next();
      if (typeof ack === "function") ack({ ok: false, reason: "EXCLU" });
    }, next);
  });
}
