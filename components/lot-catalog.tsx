"use client";

import { useEffect, useState } from "react";
import { FloatingField } from "@/components/auth/floating-field";
import { LotCard } from "@/components/lot-card";
import type { LotDetails } from "@/lib/lots";

const lotFilters = [
  { label: "Tous les lots", status: "ALL" },
  { label: "En cours", status: "OPEN" },
  { label: "À venir", status: "PENDING" },
  { label: "Terminés", status: "CLOSED" },
] as const;

type LotFilter = (typeof lotFilters)[number]["status"];

export function LotCatalog({ limit }: { limit?: number }) {
  const [lots, setLots] = useState<LotDetails[]>([]);
  const [filter, setFilter] = useState<LotFilter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/lots")
      .then(async (response) => {
        if (!response.ok) throw new Error("Impossible de charger les lots.");
        const data: LotDetails[] = await response.json();
        if (active) setLots(data);
      })
      .catch((loadError: unknown) => {
        console.error("Chargement des lots :", loadError);
        if (active) setError("Les lots sont momentanément indisponibles.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const matchingLots = lots.filter(
    (lot) =>
      (filter === "ALL" || lot.status === filter) &&
      lot.title.toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr")),
  );
  const visibleLots = limit ? matchingLots.slice(0, limit) : matchingLots;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
        <p className="text-sm text-gray-500">
          {loading ? "Chargement des lots…" : `${lots.length} objets dans cette sélection`}
        </p>
        <FloatingField
          name="search"
          label="Rechercher un lot"
          type="search"
          required={false}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          wrapperClassName="w-full sm:w-72"
        />
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {lotFilters.map((item) => (
          <button
            key={item.status}
            onClick={() => setFilter(item.status)}
            aria-pressed={filter === item.status}
            className={`rounded-md px-4 py-2 text-sm font-medium transition ${filter === item.status ? "bg-[#0A0A0A] text-white" : "bg-white text-gray-600 hover:bg-gray-200"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleLots.map((lot) => (
          <LotCard key={lot.id} lot={lot} />
        ))}
      </div>
      {loading && (
        <p role="status" className="surface p-10 text-center text-gray-500">
          Chargement des lots…
        </p>
      )}
      {error && (
        <p role="alert" className="surface p-10 text-center text-gray-500">
          {error}
        </p>
      )}
      {!loading && !error && matchingLots.length === 0 && (
        <p className="surface p-10 text-center text-gray-500">
          Aucun lot ne correspond à votre recherche.
        </p>
      )}
    </>
  );
}
