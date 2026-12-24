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
import { rooms, type BidRefusal, type LotSummary } from "../../shared/events";
import { pushDashboard } from "../admin";
import { notify } from "../notifications";

let auctionServer: IO | undefined;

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

export function setAuctionServer(io: IO) {
  auctionServer = io;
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
