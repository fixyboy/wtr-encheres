"use client";

// Fouad · US13 + US14 + US15 — Le tableau de bord du commissaire-priseur.
//   US13 : l'état de départ vient de l'API REST (GET /api/admin/dashboard).
//   US14 : ensuite, chaque changement arrive par SSE (/sse/admin, événement « stats »), sans recharger la page.
//   US15 : un bouton « Exclure » à côté de chaque enchérisseur (WebSocket, il faut donc ouvrir socket.io).
import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle, Package, ArrowUpRight, CircleAlert } from "lucide-react";
import { toast } from "react-toastify";
import { KickButton } from "@/components/admin/kick-button";
import { getSocket } from "@/lib/socket";
import { useEventSource } from "@/lib/use-event-source";
import type { SseEvents } from "@/shared/events";

const STATUS = { PENDING: "En attente", OPEN: "En cours", CLOSED: "Terminée" };
const STATUS_STYLE = {
  PENDING: "text-[#0A0A0A]",
  OPEN: "bg-[#D7F321] text-[#0A0A0A]",
  CLOSED: "text-[#0A0A0A]",
};

export default function DashboardPage() {
  const [failed, setFailed] = useState(false);
  const [stats, setStats] = useState<SseEvents["stats"] | null>(null);

  // US13 : les données de départ
  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((res) => {
        if (!res.ok)
          throw new Error("Impossible de charger le tableau de bord.");
        return res.json();
      })
      .then(setStats)
      .catch(() => {
        setFailed(true);
        toast.error("Impossible de charger le tableau de bord.");
      });
  }, []);

  // US14 : les mises à jour en direct
  useEventSource("/sse/admin", { stats: setStats });

  // US15 : la connexion socket.io qui sert à exclure
  useEffect(() => {
    const socket = getSocket();
    socket.connect();
    return () => {
      socket.disconnect();
    };
  }, []);

  if (!stats) {
    if (failed)
      return (
        <main className="surface p-10 text-center">
          <CircleAlert className="mx-auto mb-4 text-[#0A0A0A]" />
          <h1 className="text-xl font-semibold">
            Le tableau de bord est indisponible
          </h1>
          <p className="mt-3 text-sm text-[#0A0A0A]">
            Les données n’ont pas pu être chargées.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="primary-button mt-5"
          >
            Réessayer
          </button>
        </main>
      );
    return (
      <div
        role="status"
        className="surface flex items-center justify-center gap-3 p-12 text-sm text-[#0A0A0A]"
      >
        <LoaderCircle className="animate-spin" size={20} aria-hidden="true" />
        Chargement du tableau de bord
      </div>
    );
  }

  const indicators = [
    { label: "Personnes connectées", value: stats.connectedUsers },
    {
      label: "Ventes en cours",
      value: stats.lots.filter((lot) => lot.status === "OPEN").length,
    },
    { label: "Lots au catalogue", value: stats.lots.length },
    {
      label: "Ventes terminées",
      value: stats.lots.filter((lot) => lot.status === "CLOSED").length,
    },
  ];

  return (
    <main className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="mt-2 text-sm leading-6 text-[#0A0A0A]">
            Vue d’ensemble des ventes et de l’activité des salons.
          </p>
        </div>
        <Link
          href="/admin/lots"
          className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
        >
          Gérer les lots <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>

      <dl className="grid gap-6 py-3 sm:grid-cols-2 lg:grid-cols-4">
        {indicators.map(({ label, value }) => (
          <div key={label} className="surface p-5">
            <dt className="text-sm">{label}</dt>
            <dd className="mt-2 text-3xl font-semibold tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <section className="surface min-w-0 p-5 sm:p-6" aria-labelledby="sales-title">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="sales-title" className="text-lg font-semibold">
              Suivi des ventes
            </h2>
            <p className="mt-1 text-sm text-[#0A0A0A]">
              Prix, échéances et participants par salon.
            </p>
          </div>
          <span className="text-xs font-medium text-[#0A0A0A]">
            {stats.lots.length} lot{stats.lots.length > 1 ? "s" : ""}
          </span>
        </div>
        <div
          className="overflow-x-auto"
          role="region"
          aria-label="Tableau des ventes, défilement horizontal disponible"
          tabIndex={0}
        >
          <table className="data-table dashboard-table min-w-[820px]">
            <caption className="sr-only">
              État des lots, prix courant, fin de vente et enchérisseurs
              présents dans chaque salle.
            </caption>
            <thead>
              <tr>
                <th scope="col" className="w-[29%]">
                  Lot
                </th>
                <th scope="col" className="w-[15%]">
                  Statut
                </th>
                <th scope="col" className="w-[15%] text-right">
                  Prix courant
                </th>
                <th scope="col" className="w-[17%]">
                  Fin de la vente
                </th>
                <th scope="col" className="w-[24%]">
                  Enchérisseurs
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.lots.map((lot) => (
                <tr key={lot.id} className="align-top hover:bg-[#F6F8EE]">
                  <td>
                    <span className="font-medium text-[#0A0A0A]">
                      {lot.title}
                    </span>
                    <span className="mt-1 block text-xs text-[#0A0A0A]">
                      Lot n°{String(lot.id).padStart(3, "0")}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`inline-flex items-center whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[lot.status]}`}
                    >
                      {STATUS[lot.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap text-right text-base font-semibold tabular-nums">
                    {lot.currentPrice.toLocaleString("fr-FR", {
                      style: "currency",
                      currency: "EUR",
                      maximumFractionDigits: 0,
                    })}
                  </td>
                  <td className="whitespace-nowrap text-[#0A0A0A]">
                    {lot.endsAt ? (
                      <time dateTime={lot.endsAt}>
                        {new Date(lot.endsAt).toLocaleString("fr-FR", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                    ) : (
                      <span className="text-sm text-[#0A0A0A]">
                        {lot.status === "PENDING"
                          ? "Non démarrée"
                          : "Non renseignée"}
                      </span>
                    )}
                  </td>
                  <td>
                    {lot.bidders.length ? (
                      <div>
                        <p className="mb-3 text-xs font-medium text-[#0A0A0A]">
                          {lot.bidders.length} participant
                          {lot.bidders.length > 1 ? "s" : ""}
                        </p>
                        <ul className="space-y-3">
                          {lot.bidders.map((user) => (
                            <li
                              key={user.id}
                              className="flex items-center justify-between gap-3"
                            >
                              <span className="text-sm">{user.name}</span>
                              <KickButton lotId={lot.id} user={user} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <span className="text-sm text-[#0A0A0A]">
                        Aucun participant
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {stats.lots.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <Package
                      size={28}
                      className="mx-auto mb-3 text-[#0A0A0A]"
                    />
                    <p className="font-medium">Aucun lot au catalogue</p>
                    <p className="mt-2 text-sm text-[#0A0A0A]">
                      Les ventes apparaîtront ici une fois les lots créés.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="pt-4 text-xs text-[#0A0A0A]">
          Les prix et les participants sont actualisés à partir des données du
          serveur.
        </div>
      </section>
    </main>
  );
}
