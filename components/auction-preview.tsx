"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, CircleAlert, Clock3, Trophy } from "lucide-react";
import { toast } from "react-toastify";
import { FloatingField } from "@/components/auth/floating-field";

export function AuctionPreview({
  price,
  status,
  endsAt,
}: {
  price: number;
  status: string;
  endsAt: string | null;
}) {
  const [result, setResult] = useState<"accepted" | "refused" | null>(null);
  const [now, setNow] = useState(Date.now);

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
    const amount = Number(new FormData(event.currentTarget).get("amount"));
    const accepted = Number.isFinite(amount) && amount > price;
    setResult(accepted ? "accepted" : "refused");
    if (accepted)
      toast.success(
        "Exemple : votre offre a été acceptée. Aucune offre réelle n’a été envoyée.",
      );
    else toast.error(`Exemple : votre offre doit dépasser ${price} €.`);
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
          <p className="font-semibold">Lot adjugé à Bob</p>
          <p className="mt-1 text-sm text-gray-600">Prix final : {price} €</p>
          <p className="mt-2 text-xs text-gray-500">
            Résultat d’exemple · Les offres sont fermées.
          </p>
        </div>
      )}
      <form onSubmit={bid} className="space-y-3">
        <FloatingField
          name="amount"
          label="Votre offre (€)"
          type="number"
          min="1"
          step="1"
          disabled={status !== "En cours" || auctionExpired}
        />
        <button
          disabled={status !== "En cours" || auctionExpired}
          className="primary-button w-full"
        >
          {auctionExpired
            ? "Échéance atteinte"
            : status === "Terminée"
            ? "Vente terminée"
            : status === "À venir"
              ? "Vente à venir"
              : "Proposer une offre"}
        </button>
      </form>
      {result && (
        <div
          role="status"
          className={`mt-4 flex gap-2 rounded-md p-3 text-sm ${result === "accepted" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}
        >
          {result === "accepted" ? (
            <CheckCircle2 size={18} className="shrink-0" />
          ) : (
            <CircleAlert size={18} className="shrink-0" />
          )}
          <p>
            {result === "accepted"
              ? "Offre acceptée — aperçu de la confirmation, sans enregistrement."
              : `Offre refusée — le montant doit dépasser ${price} €.`}
          </p>
        </div>
      )}
      {status === "En cours" && countdown !== null && (
        <p className="mt-4 text-xs leading-5 text-gray-500">
          Le compte à rebours est calculé à partir de l’échéance enregistrée par
          le serveur.
        </p>
      )}
    </div>
  );
}
