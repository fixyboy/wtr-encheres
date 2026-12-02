// Fouad · US12 à US15 — L'espace administrateur
//   US12 Espace admin (REST) : requireAdmin réserve une route au commissaire-priseur (tout le monde peut s'en servir).
//   US13 Tableau de bord (REST) : GET /api/admin/dashboard renvoie l'état des ventes au chargement de la page.
//   US14 Tableau de bord en direct (SSE) : GET /sse/admin envoie l'événement « stats » à chaque changement.
//   US15 Modération (WebSocket) : mod:kick exclut un enchérisseur d'une salle (plus bas).
//
// Points de contact :
//   - Aimé (US01) : son middleware de connexion met l'utilisateur connecté dans res.locals.user (routes /api et /sse)
//     et dans socket.data.user (socket.io). Sans lui, personne n'est admin : tout répond 401.
//   - Joel : appeler pushDashboard() après une offre, un lancement ou une clôture (le prix ou le statut change).
import { Router, type NextFunction, type Request, type Response } from "express";
import { prisma } from "../db";
import { Channel, send } from "../lib/sse-hub";
import { rooms, type PublicUser, type SseEvents } from "../../shared/events";
import type { AppSocket, IO } from "../socket";

export const adminApi = Router();
export const adminSse = Router();

/** Les admins qui regardent le tableau de bord. */
export const dashboardChannel = new Channel();

/** Le serveur socket.io, gardé au premier appel de registerModerationHandlers (pour savoir qui est dans quelle salle). */
let io: IO | undefined;

// ---------- US12 : réservé au commissaire-priseur ----------

export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  const user: PublicUser | undefined = res.locals.user;
  if (!user) return res.status(401).json({ error: "Connectez-vous d'abord." });
  if (user.role !== "ADMIN") return res.status(403).json({ error: "Réservé au commissaire-priseur." });
  next();
}

adminApi.use(requireAdmin); // toutes les routes /api/admin/*

// Le layout de l'espace admin demande ici s'il a le droit de s'afficher.
adminApi.get("/check", (_req, res) => {
  res.json({ ok: true });
});

// ---------- US13 : les données du tableau de bord ----------

async function getStats(): Promise<SseEvents["stats"]> {
  const lots = await prisma.lot.findMany({ orderBy: { id: "asc" } });
  // Tous les onglets connectés en WebSocket, avec leurs salles et leur utilisateur.
  const sockets = io ? await io.fetchSockets() : [];

  return {
    connectedUsers: new Set(sockets.map((s) => s.data.user?.id ?? s.id)).size,
    lots: lots.map((lot) => {
      // Les enchérisseurs dans la salle de ce lot : une fois chacun, même s'il a plusieurs onglets ouverts.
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

// ---------- US14 : le tableau de bord en direct ----------

adminSse.get("/", requireAdmin, async (_req, res) => {
  dashboardChannel.subscribe(res);
  // L'état actuel tout de suite : rien n'est perdu entre le chargement de la page et l'ouverture du flux,
  // ni pendant une coupure (EventSource se reconnecte tout seul et reçoit à nouveau l'état complet).
  send(res, "stats", await getStats());
});

/** Recalcule le tableau de bord et l'envoie aux admins qui le regardent. */
export async function pushDashboard() {
  if (dashboardChannel.size === 0) return; // personne ne regarde
  try {
    dashboardChannel.broadcast("stats", await getStats());
  } catch (error) {
    console.error("Tableau de bord :", error);
  }
}

// ---------- US15 : la modération ----------

/** Ce qu'un enchérisseur exclu ne peut plus faire dans la salle d'un lot. */
const BLOCKED_WHEN_BANNED = ["room:join", "chat:send", "bid:place"];

async function isBanned(lotId: unknown, userId: number) {
  if (typeof lotId !== "number") return false;
  const ban = await prisma.ban.findUnique({ where: { lotId_userId: { lotId, userId } } });
  return ban !== null;
}

export function registerModerationHandlers(server: IO, socket: AppSocket) {
  if (!io) {
    io = server;
    // socket.io prévient chaque fois qu'un onglet entre dans une salle ou en sort (connexion, salon, déconnexion) :
    // le nombre de connectés et d'enchérisseurs se met à jour sans que les autres modules aient à nous appeler.
    io.of("/").adapter.on("join-room", pushDashboard);
    io.of("/").adapter.on("leave-room", pushDashboard);
    void pushDashboard();
  }

  // 1. L'exclusion. Seul le commissaire-priseur peut exclure : on vérifie son rôle côté serveur.
  socket.on("mod:kick", async ({ lotId, userId }, ack) => {
    if (socket.data.user?.role !== "ADMIN") return ack({ ok: false, reason: "Réservé au commissaire-priseur." });

    try {
      // Enregistrée en base : l'exclusion tient même s'il recharge la page ou si le serveur redémarre.
      await prisma.ban.upsert({ where: { lotId_userId: { lotId, userId } }, update: {}, create: { lotId, userId } });
    } catch {
      return ack({ ok: false, reason: "Lot ou enchérisseur introuvable." });
    }

    // On prévient chacun de ses onglets ouverts dans la salle, et on les en sort.
    for (const s of await server.in(rooms.lot(lotId)).fetchSockets()) {
      if (s.data.user?.id === userId) {
        s.emit("room:kicked", { lotId });
        s.leave(rooms.lot(lotId));
      }
    }
    ack({ ok: true });
  });

  // 2. Le blocage. Un middleware (comme au TP 5, mais sur chaque événement de ce socket) passe avant les handlers
  //    d'Aimé et de Joel : si un exclu essaie de rejoindre la salle, d'écrire ou d'enchérir, l'événement s'arrête ici.
  socket.use(([event, payload, ack], next) => {
    const user = socket.data.user;
    if (!user || !BLOCKED_WHEN_BANNED.includes(event)) return next();

    isBanned(payload?.lotId, user.id).then((banned) => {
      if (!banned) return next();
      if (typeof ack === "function") ack({ ok: false, reason: "EXCLU" }); // on répond à sa place, sans appeler next()
    }, next);
  });
}
