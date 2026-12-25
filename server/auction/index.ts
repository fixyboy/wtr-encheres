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
import { prisma } from "../db";
import { rooms, type BidRefusal, type LotSummary, type PublicUser } from "../../shared/events";
import { pushDashboard } from "../admin";
import { notify } from "../notifications";

let auctionServer: IO | undefined;
let closureRestoreStarted = false;
const closureTimers = new Map<number, ReturnType<typeof setTimeout>>();

type StartAuctionResult =
  | { ok: true; lot: LotSummary }
  | { ok: false; status: 404 | 409; error: string };

type LockedLot = {
  status: string;
  currentPrice: number;
  endsAt: Date | null;
  title: string;
};

type PlaceBidResult =
  | { ok: true; endsAt: string; title: string; previousBidderId: number | null }
  | { ok: false; reason: BidRefusal };

type CloseAuctionResult =
  | { kind: "closed"; winner: PublicUser | null; finalPrice: number; title: string }
  | { kind: "reschedule"; endsAt: Date }
  | { kind: "skip" };

export function setAuctionServer(io: IO) {
  auctionServer = io;
  if (!closureRestoreStarted) {
    closureRestoreStarted = true;
    void restoreOpenAuctions().catch((error: unknown) => {
      console.error("Restauration des clôtures d'enchères :", error);
    });
  }
}

function scheduleClosure(lotId: number, endsAt: Date) {
  const previousTimer = closureTimers.get(lotId);
  if (previousTimer) clearTimeout(previousTimer);

  const delay = Math.min(Math.max(endsAt.getTime() - Date.now(), 0), 2_147_483_647);
  const timer = setTimeout(() => {
    if (closureTimers.get(lotId) !== timer) return;
    closureTimers.delete(lotId);
    void closeAuction(lotId).catch((error: unknown) => {
      console.error("Clôture automatique de l'enchère :", error);
    });
  }, delay);
  closureTimers.set(lotId, timer);
}

async function restoreOpenAuctions() {
  const openLots = await prisma.lot.findMany({
    where: { status: "OPEN" },
    select: { id: true, endsAt: true },
  });

  for (const lot of openLots) {
    if (lot.endsAt) scheduleClosure(lot.id, lot.endsAt);
    else console.error(`Le lot ouvert ${lot.id} n'a pas d'échéance.`);
  }
}

async function closeAuction(lotId: number) {
  const result = await prisma.$transaction(async (transaction): Promise<CloseAuctionResult> => {
    const [lot] = await transaction.$queryRaw<LockedLot[]>`
      SELECT "status"::text AS "status", "currentPrice", "endsAt", "title"
      FROM "Lot"
      WHERE "id" = ${lotId}
      FOR UPDATE
    `;

    if (!lot || lot.status !== "OPEN" || !lot.endsAt) return { kind: "skip" };
    if (lot.endsAt.getTime() > Date.now()) {
      return { kind: "reschedule", endsAt: lot.endsAt };
    }

    const lastBid = await transaction.bid.findFirst({
      where: { lotId },
      orderBy: { id: "desc" },
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    });

    await transaction.lot.update({
      where: { id: lotId },
      data: { status: "CLOSED", winnerId: lastBid?.userId ?? null },
    });

    return {
      kind: "closed",
      winner: lastBid?.user ?? null,
      finalPrice: lot.currentPrice,
      title: lot.title,
    };
  });

  if (result.kind === "reschedule") {
    scheduleClosure(lotId, result.endsAt);
    return;
  }
  if (result.kind === "skip") return;
  if (!auctionServer) throw new Error("Le serveur Socket.IO n'est pas prêt.");

  auctionServer.to(rooms.lot(lotId)).emit("lot:closed", {
    lotId,
    winner: result.winner,
    finalPrice: result.finalPrice,
  });
  if (result.winner) {
    notify(result.winner.id, "won", {
      lotId,
      title: result.title,
      price: result.finalPrice,
    });
  }
  await pushDashboard();
}

async function placeBid(lotId: number, amount: number, userId: number): Promise<PlaceBidResult> {
  return prisma.$transaction(async (transaction): Promise<PlaceBidResult> => {
    const [lot] = await transaction.$queryRaw<LockedLot[]>`
      SELECT "status"::text AS "status", "currentPrice", "endsAt", "title"
      FROM "Lot"
      WHERE "id" = ${lotId}
      FOR UPDATE
    `;

    const now = Date.now();
    if (!lot || lot.status !== "OPEN" || !lot.endsAt || lot.endsAt.getTime() <= now) {
      return { ok: false, reason: "LOT_CLOS" };
    }

    const ban = await transaction.ban.findUnique({
      where: { lotId_userId: { lotId, userId } },
    });
    if (ban) return { ok: false, reason: "EXCLU" };
    if (amount <= lot.currentPrice) return { ok: false, reason: "TROP_BAS" };

    const previousBid = await transaction.bid.findFirst({
      where: { lotId },
      orderBy: { id: "desc" },
      select: { userId: true },
    });
    const endsAt =
      lot.endsAt.getTime() - now <= 30_000
        ? new Date(lot.endsAt.getTime() + 30_000)
        : lot.endsAt;

    await transaction.bid.create({ data: { lotId, amount, userId } });
    await transaction.lot.update({ where: { id: lotId }, data: { currentPrice: amount, endsAt } });

    return {
      ok: true,
      endsAt: endsAt.toISOString(),
      title: lot.title,
      previousBidderId: previousBid?.userId ?? null,
    };
  });
}

export async function startAuction(lotId: number): Promise<StartAuctionResult> {
  if (!auctionServer) throw new Error("Le serveur Socket.IO n'est pas prêt.");

  const lot = await prisma.lot.findUnique({ where: { id: lotId } });
  if (!lot) return { ok: false, status: 404, error: "Lot introuvable." };
  if (lot.status !== "PENDING") {
    return { ok: false, status: 409, error: "Seul un lot en attente peut être lancé." };
  }

  const endsAt = new Date(Date.now() + lot.durationSec * 1000);
  const result = await prisma.lot.updateMany({
    where: { id: lotId, status: "PENDING" },
    data: { status: "OPEN", endsAt },
  });

  if (result.count === 0) {
    const currentLot = await prisma.lot.findUnique({ where: { id: lotId } });
    return currentLot
      ? { ok: false, status: 409, error: "Ce lot a déjà été lancé." }
      : { ok: false, status: 404, error: "Lot introuvable." };
  }

  const startedLot = await prisma.lot.findUnique({ where: { id: lotId } });
  if (!startedLot) throw new Error("Le lot lancé est introuvable.");

  const summary: LotSummary = {
    id: startedLot.id,
    title: startedLot.title,
    status: startedLot.status,
    currentPrice: startedLot.currentPrice,
    endsAt: startedLot.endsAt?.toISOString() ?? null,
  };

  if (!startedLot.endsAt) throw new Error("L'échéance du lot lancé est introuvable.");
  scheduleClosure(lotId, startedLot.endsAt);
  auctionServer.to(rooms.lot(lotId)).emit("lot:started", summary);
  await pushDashboard();
  return { ok: true, lot: summary };
}

export function registerAuctionHandlers(io: IO, socket: AppSocket) {
  setAuctionServer(io);

  socket.on("bid:place", async (payload, ack) => {
    if (typeof ack !== "function") return;
    if (
      !payload ||
      !Number.isSafeInteger(payload.lotId) ||
      payload.lotId <= 0 ||
      !Number.isSafeInteger(payload.amount) ||
      payload.amount <= 0 ||
      payload.amount > 2_147_483_647
    ) {
      return ack({ ok: false, reason: "TROP_BAS" });
    }

    const user = socket.data.user;
    if (!user || !socket.rooms.has(rooms.lot(payload.lotId))) {
      return ack({ ok: false, reason: "NON_CONNECTE" });
    }

    try {
      const result = await placeBid(payload.lotId, payload.amount, user.id);
      if (!result.ok) return ack(result);

      scheduleClosure(payload.lotId, new Date(result.endsAt));
      io.to(rooms.lot(payload.lotId)).emit("bid:new", {
        lotId: payload.lotId,
        amount: payload.amount,
        bidder: user,
        endsAt: result.endsAt,
      });

      ack({ ok: true });

      if (result.previousBidderId && result.previousBidderId !== user.id) {
        notify(result.previousBidderId, "outbid", {
          lotId: payload.lotId,
          title: result.title,
          amount: payload.amount,
        });
      }

      void pushDashboard();
    } catch (error) {
      console.error("Enregistrement de l'offre :", error);
    }
  });
}
