"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AuctionPreview } from "@/components/auction-preview";
import { RoomPreview } from "@/components/room-preview";
import { getSocket } from "@/lib/socket";
import { lotStatusLabel, type LotDetails as Lot } from "@/lib/lots";
import type { BidHistoryEntry, LotSummary, ServerToClientEvents } from "@/shared/events";
import { demoLots } from "@/lib/demo";

function formatDuration(seconds: number): string {
  if (seconds % 60 === 0) return `${seconds / 60} minute${seconds === 60 ? "" : "s"}`;
  return `${seconds} secondes`;
}

export function LotDetails({ lotId }: { lotId: string }) {
  const [lot, setLot] = useState<Lot | null>(null);
  const [bids, setBids] = useState<BidHistoryEntry[]>([]);
  const [joined, setJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const handleRoomStateChange = useCallback((isJoined: boolean, roomLot?: LotSummary) => {
    setJoined(isJoined);
    if (roomLot) {
      setLot((currentLot) => currentLot ? { ...currentLot, ...roomLot } : currentLot);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetch(`/api/lots/${encodeURIComponent(lotId)}`)
      .then(async (response) => {
        if (response.status === 404 || response.status === 400) {
          if (active) setMissing(true);
          return;
        }
        if (!response.ok) throw new Error("Impossible de charger ce lot.");
        const data: Lot = await response.json();
        if (active) {
          setLot(data);
          setBids(data.bids ?? []);
        }
      })
      .catch((loadError: unknown) => {
        console.error("Chargement du lot :", loadError);
        if (active) setError("Ce lot est momentanément indisponible.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lotId]);

  useEffect(() => {
    if (!joined) return;

    let active = true;
    fetch(`/api/lots/${encodeURIComponent(lotId)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Impossible d'actualiser l'historique des offres.");
        const data: Lot = await response.json();
        if (!active) return;

        setBids((currentBids) => {
          const byAmount = new Map(currentBids.map((bid) => [bid.amount, bid]));
          for (const bid of data.bids ?? []) byAmount.set(bid.amount, bid);
          return [...byAmount.values()].sort((a, b) => b.amount - a.amount);
        });
        setHistoryError("");
      })
      .catch((loadError: unknown) => {
        console.error("Actualisation de l'historique des offres :", loadError);
        if (active) setHistoryError("Impossible d'actualiser l'historique des offres.");
      });

    return () => {
      active = false;
    };
  }, [joined, lotId]);

  useEffect(() => {
    const socket = getSocket();
    const lotStarted = (startedLot: LotSummary) => {
      if (startedLot.id !== Number(lotId)) return;
      setLot((currentLot) =>
        currentLot ? { ...currentLot, ...startedLot } : currentLot,
      );
    };
    const newBid: ServerToClientEvents["bid:new"] = (bid) => {
      if (bid.lotId !== Number(lotId)) return;
      setLot((currentLot) =>
        currentLot
          ? { ...currentLot, currentPrice: bid.amount, endsAt: bid.endsAt }
          : currentLot,
      );
      setBids((currentBids) => {
        const byAmount = new Map(currentBids.map((entry) => [entry.amount, entry]));
        byAmount.set(bid.amount, {
          amount: bid.amount,
          bidder: bid.bidder,
          createdAt: null,
        });
        return [...byAmount.values()].sort((a, b) => b.amount - a.amount);
      });
    };
    const lotClosed: ServerToClientEvents["lot:closed"] = (closedLot) => {
      if (closedLot.lotId !== Number(lotId)) return;
      setLot((currentLot) =>
        currentLot
          ? {
              ...currentLot,
              status: "CLOSED",
              currentPrice: closedLot.finalPrice,
              winner: closedLot.winner,
            }
          : currentLot,
      );
    };

    socket.on("lot:started", lotStarted);
    socket.on("bid:new", newBid);
    socket.on("lot:closed", lotClosed);
    return () => {
      socket.off("lot:started", lotStarted);
      socket.off("bid:new", newBid);
      socket.off("lot:closed", lotClosed);
    };
  }, [lotId]);

  if (loading) {
    return (
      <main className="page-container">
        <p role="status" className="surface p-10 text-center text-gray-500">
          Chargement du lot…
        </p>
      </main>
    );
  }

  if (missing || error || !lot) {
    return (
      <main className="page-container">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm underline">
          <ArrowLeft size={16} aria-hidden="true" />
          Retour aux lots
        </Link>
        <p role={error ? "alert" : "status"} className="surface p-10 text-center text-gray-500">
          {error || "Lot introuvable."}
        </p>
      </main>
    );
  }

  const status = lotStatusLabel[lot.status];
  const fallbackImage = demoLots.find((demoLot) => demoLot.id === lot.id)?.image;

  return (
    <main className="page-container">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#0A0A0A] hover:text-black"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Retour aux lots
      </Link>

      <div className="grid items-start gap-7 lg:grid-cols-2">
        <article className="surface min-w-0 overflow-hidden">
          <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
            <Image
              src={lot.image ?? fallbackImage ?? "/lots/montre.svg"}
              alt={lot.title}
              fill
              priority
              unoptimized
              sizes="(min-width: 1152px) 540px, (min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A0A0A]">
              <span>Lot n°{String(lot.id).padStart(3, "0")}</span>
              <span
                className={
                  lot.status === "OPEN"
                    ? "rounded bg-[#D7F321] px-2 py-1 font-medium text-black"
                    : "font-medium text-[#0A0A0A]"
                }
              >
                {status}
              </span>
            </div>
            <h1 className="text-2xl font-semibold leading-tight tracking-tight">
              {lot.title}
            </h1>

            <div className="my-5 flex flex-wrap items-end gap-x-5 gap-y-2">
              <div>
                <p className="mb-1 text-xs text-[#0A0A0A]">
                  {lot.status === "CLOSED" ? "Prix final" : "Prix affiché"}
                </p>
                <p className="text-3xl font-semibold tabular-nums">
                  {lot.currentPrice} €
                </p>
              </div>
              <p className="pb-1 text-sm text-[#0A0A0A]">
                Prix de départ : {lot.startPrice} €
              </p>
            </div>

            <div className="pt-5">
              <h2 className="text-base font-semibold">Description</h2>
              <p className="mt-2 text-sm leading-7 text-[#0A0A0A]">
                {lot.description}
              </p>
              <p className="mt-4 text-sm text-[#0A0A0A]">
                Durée de la vente : {formatDuration(lot.durationSec)}
              </p>
            </div>

            <section aria-labelledby="bid-title" className="mt-6 pt-5">
              <h2 id="bid-title" className="mb-4 text-base font-semibold">
                Participer à la vente
              </h2>
              <AuctionPreview
                lotId={lot.id}
                price={lot.currentPrice}
                status={status}
                endsAt={lot.endsAt}
                winner={lot.winner ?? null}
                joined={joined}
                bids={bids}
                historyError={historyError}
              />
              <a
                href="#salon"
                className="mt-5 inline-block text-sm font-medium underline underline-offset-4"
              >
                Voir le salon
              </a>
            </section>
          </div>
        </article>

        <div className="min-w-0 lg:sticky lg:top-24">
          <RoomPreview lotId={lot.id} onRoomStateChange={handleRoomStateChange} />
        </div>
      </div>
    </main>
  );
}
