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
import { rooms, type LotSummary } from "../../shared/events";
import { pushDashboard } from "../admin";

let auctionServer: IO | undefined;

type StartAuctionResult =
  | { ok: true; lot: LotSummary }
  | { ok: false; status: 404 | 409; error: string };

export function setAuctionServer(io: IO) {
  auctionServer = io;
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

export function registerAuctionHandlers(io: IO, _socket: AppSocket) {
  setAuctionServer(io);
}
