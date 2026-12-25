"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Clock3, Trophy } from "lucide-react";
import { toast } from "react-toastify";
import { FloatingField } from "@/components/auth/floating-field";
import { getSocket } from "@/lib/socket";
import type { BidHistoryEntry, BidRefusal, PublicUser } from "@/shared/events";

export function AuctionPreview({
  lotId,
  price,
  status,
  endsAt,
  winner,
  joined,
  bids,
  historyError,
}: {
  lotId: number;
  price: number;
  status: string;
  endsAt: string | null;
  winner: PublicUser | null;
  joined: boolean;
  bids: BidHistoryEntry[];
  historyError: string;
}) {
  const [now, setNow] = useState(Date.now);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (status !== "En cours" || !endsAt) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [status, endsAt]);

  const endTime = endsAt ? Date.parse(endsAt) : NaN;
  const remainingSeconds = Number.isFinite(endTime)
    ? Math.max(0, Math.ceil((endTime - now) / 1000))
    : null;
  const auctionExpired = status === "En cours" && remainingSeconds === 0;
  const countdown =
    remainingSeconds === null
      ? null
      : `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(
          remainingSeconds % 60,
        ).padStart(2, "0")}`;

  function bid(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const amount = Number(new FormData(event.currentTarget).get("amount"));
    if (!Number.isSafeInteger(amount) || amount <= price) {
      toast.error(`Votre offre doit dépasser ${price} €.`);
      return;
    }

    const socket = getSocket();
    if (!socket.connected) {
      toast.error("La connexion au serveur n'est pas disponible.");
      return;
    }

    setSending(true);
    socket.timeout(5000).emit("bid:place", { lotId, amount }, (error, response) => {
      setSending(false);
      if (error) {
        toast.error("Le serveur ne répond pas. Réessayez.");
      } else if (!response.ok) {
        const messages: Record<BidRefusal, string> = {
          TROP_BAS: "Cette offre est trop basse. Le prix courant a changé.",
          LOT_CLOS: "Cette vente est terminée ou son échéance est atteinte.",
          EXCLU: "Vous avez été exclu de ce salon.",
          NON_CONNECTE: "Rejoignez le salon avant d'enchérir.",
        };
        toast.error(messages[response.reason]);
      } else {
        toast.success("Votre offre a bien été enregistrée.");
      }
    });
  }

  return (
    <div>
      {status === "En cours" && countdown !== null && (
        <div className="mb-5 flex items-center justify-between rounded-md bg-[#F3F4F6] px-4 py-3">
          <div>
            <p className="flex items-center gap-2 text-sm text-gray-500">
              <Clock3 size={16} />
              Temps restant
            </p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{countdown}</p>
          </div>
          <span className="text-xs text-gray-500">Échéance serveur</span>
        </div>
      )}
      {status === "En cours" && countdown === null && (
        <p role="alert" className="mb-5 rounded-md bg-amber-50 p-4 text-sm text-amber-800">
          L’échéance de cette vente n’est pas disponible.
        </p>
      )}
      {status === "À venir" && (
        <div className="mb-5 rounded-md bg-[#F3F4F6] p-4">
          <p className="font-medium">La vente n’a pas encore commencé</p>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            Les offres seront ouvertes par le commissaire-priseur. Vous pouvez
            déjà consulter le salon.
          </p>
        </div>
      )}
      {status === "Terminée" && (
        <div className="mb-5 rounded-md border border-[#D7F321] bg-[#F5F9DE] p-4">
          <Trophy size={24} className="mb-3" />
          <p className="font-semibold">
            {winner ? `Lot adjugé à ${winner.name}` : "Vente clôturée sans enchère"}
          </p>
          <p className="mt-1 text-sm text-gray-600">Prix final : {price} €</p>
          <p className="mt-2 text-xs text-gray-500">
            Les offres sont fermées.
          </p>
        </div>
      )}
      {status === "En cours" && !joined && (
        <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          Rejoignez le salon pour suivre les offres et enchérir.
        </p>
      )}
      <form onSubmit={bid} className="space-y-3">
        <FloatingField
          name="amount"
          label="Votre offre (€)"
          type="number"
          min={price + 1}
          step="1"
          disabled={status !== "En cours" || auctionExpired || !joined || sending}
        />
        <button
          disabled={status !== "En cours" || auctionExpired || !joined || sending}
          className="primary-button w-full"
        >
          {sending
            ? "Envoi de l'offre…"
            : auctionExpired
            ? "Échéance atteinte"
            : status === "Terminée"
            ? "Vente terminée"
            : status === "À venir"
              ? "Vente à venir"
              : "Proposer une offre"}
        </button>
      </form>
      {historyError && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {historyError}
        </p>
      )}
      <section aria-labelledby="bid-history-title" className="mt-6">
        <h3 id="bid-history-title" className="mb-3 text-sm font-semibold">
          Historique des offres
        </h3>
        {bids.length ? (
          <ol className="max-h-64 space-y-2 overflow-y-auto">
            {bids.map((entry) => (
              <li
                key={entry.amount}
                className="flex items-center justify-between gap-3 rounded-md bg-[#F3F4F6] px-3 py-2 text-sm"
              >
                <span>{entry.bidder.name}</span>
                <span className="font-semibold tabular-nums">{entry.amount} €</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-gray-500">Aucune offre pour le moment.</p>
        )}
      </section>
      {status === "En cours" && countdown !== null && (
        <p className="mt-4 text-xs leading-5 text-gray-500">
          Le compte à rebours est calculé à partir de l’échéance enregistrée par
          le serveur.
        </p>
      )}
    </div>
  );
}
