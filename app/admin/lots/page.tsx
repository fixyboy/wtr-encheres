"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, Play, Plus } from "lucide-react";
import type { LotSummary } from "@/shared/events";
import type { LotDetails } from "@/lib/lots";
import { demoLots } from "@/lib/demo";
import { lotStatusLabel } from "@/lib/lots";

export default function AdminLotsPage() {
  const [lots, setLots] = useState<LotDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startingLotId, setStartingLotId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/lots")
      .then(async (response) => {
        if (!response.ok) throw new Error("Impossible de charger les lots.");
        const data: LotDetails[] = await response.json();
        if (active) setLots(data);
      })
      .catch((loadError: unknown) => {
        console.error("Chargement des lots admin :", loadError);
        if (active) setError("Impossible de charger les lots.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function launchLot(lotId: number) {
    setError("");
    setStartingLotId(lotId);

    try {
      const response = await fetch(`/api/lots/${lotId}/start`, { method: "POST" });
      if (!response.ok) {
        const result: { error?: string } = await response.json();
        throw new Error(result.error ?? "Impossible de lancer cette vente.");
      }

      const startedLot: LotSummary = await response.json();
      setLots((currentLots) =>
        currentLots.map((lot) => (lot.id === lotId ? { ...lot, ...startedLot } : lot)),
      );
    } catch (launchError: unknown) {
      console.error("Lancement de la vente :", launchError);
      setError(
        launchError instanceof Error
          ? launchError.message
          : "Impossible de lancer cette vente.",
      );
    } finally {
      setStartingLotId(null);
    }
  }

  return (
    <main>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Gestion des lots</h1>
          <p className="mt-2 text-[#0A0A0A]">
            Préparez les objets de vos prochaines ventes.
          </p>
        </div>
        <Link href="/admin/lots/new" className="primary-button">
          <Plus size={18} />
          Créer un lot
        </Link>
      </div>
      {error && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {loading ? (
        <p role="status" className="surface p-10 text-center text-gray-500">
          Chargement des lots…
        </p>
      ) : (
        <div className="surface overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Lot</th>
                <th scope="col" className="text-right">
                  Prix de départ
                </th>
                <th scope="col" className="text-right">
                  Prix actuel
                </th>
                <th scope="col">Statut</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lots.map((lot) => {
                const fallbackImage = demoLots.find((demoLot) => demoLot.id === lot.id)?.image;

                return (
                  <tr key={lot.id}>
                    <td>
                      <div className="flex min-w-56 items-center gap-3">
                        <Image
                          src={lot.image ?? fallbackImage ?? "/lots/montre.svg"}
                          alt=""
                          width={64}
                          height={48}
                          unoptimized
                          className="rounded object-cover"
                        />
                        <div>
                          <Link
                            href={`/lots/${lot.id}`}
                            className="font-medium hover:underline"
                          >
                            {lot.title}
                          </Link>
                          <p className="mt-1 text-xs text-[#0A0A0A]">
                            Lot n°{lot.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-right tabular-nums">
                      {lot.startPrice} €
                    </td>
                    <td className="whitespace-nowrap text-right font-semibold tabular-nums">
                      {lot.currentPrice} €
                    </td>
                    <td>
                      <span
                        className={
                          lot.status === "OPEN"
                            ? "rounded bg-[#D7F321] px-2 py-1 text-xs font-medium"
                            : "text-xs font-medium"
                        }
                      >
                        {lotStatusLabel[lot.status]}
                      </span>
                    </td>
                    <td>
                      {lot.status === "PENDING" && (
                        <button
                          type="button"
                          disabled={startingLotId !== null}
                          onClick={() => void launchLot(lot.id)}
                          className="primary-button mb-3 whitespace-nowrap px-3 py-2 disabled:opacity-50"
                        >
                          <Play size={14} />
                          {startingLotId === lot.id ? "Lancement…" : "Lancer la vente"}
                        </button>
                      )}
                      {lot.status === "PENDING" ? (
                        <Link
                          href={`/admin/lots/${lot.id}/edit`}
                          className="inline-flex items-center gap-2 text-sm font-medium"
                        >
                          <Pencil size={15} />
                          Modifier
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-500">Modification verrouillée</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!lots.length && (
            <p className="p-8 text-center text-sm text-gray-500">
              Aucun lot à afficher.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
