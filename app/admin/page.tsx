"use client";

// Fouad · US13 + US14 + US15 — Le tableau de bord du commissaire-priseur.
//   US13 : l'état de départ vient de l'API REST (GET /api/admin/dashboard).
//   US14 : ensuite, chaque changement arrive par SSE (/sse/admin, événement « stats »), sans recharger la page.
//   US15 : un bouton « Exclure » à côté de chaque enchérisseur (WebSocket, il faut donc ouvrir socket.io).
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LoaderCircle,
  Users,
  Gavel,
  Package,
  CheckCircle2,
  ArrowUpRight,
  CircleAlert,
} from "lucide-react";
import { toast } from "react-toastify";
import { KickButton } from "@/components/admin/kick-button";
import { getSocket } from "@/lib/socket";
import { useEventSource } from "@/lib/use-event-source";
import type { SseEvents } from "@/shared/events";

const STATUS = { PENDING: "En attente", OPEN: "En cours", CLOSED: "Terminée" };
const STATUS_STYLE = {
  PENDING: "border-gray-200 bg-gray-50 text-gray-600",
  OPEN: "border-[#C6DB61] bg-[#F0F6D3] text-[#3D4E12]",
  CLOSED: "border-gray-200 bg-gray-100 text-gray-600",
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
        <main className="surface border border-gray-200 p-10 text-center">
          <CircleAlert className="mx-auto mb-4 text-gray-500" />
          <h1 className="text-xl font-semibold">
            Le tableau de bord est indisponible
          </h1>
          <p className="mt-3 text-sm text-gray-500">
            Les données n’ont pas pu être chargées.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="secondary-button mt-5"
          >
            Réessayer
          </button>
        </main>
      );
    return (
      <div
        role="status"
        className="surface flex items-center justify-center gap-3 p-12 text-sm text-gray-500"
      >
        <LoaderCircle className="animate-spin" size={20} aria-hidden="true" />
        Chargement du tableau de bord
      </div>
    );
  }

  const indicators = [
    { label: "Personnes connectées", value: stats.connectedUsers, icon: Users },
    {
      label: "Ventes en cours",
      value: stats.lots.filter((lot) => lot.status === "OPEN").length,
      icon: Gavel,
    },
    { label: "Lots au catalogue", value: stats.lots.length, icon: Package },
    {
      label: "Ventes terminées",
      value: stats.lots.filter((lot) => lot.status === "CLOSED").length,
      icon: CheckCircle2,
    },
  ];

  return (
    <main className="space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="page-title">Tableau de bord</h1>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            Vue d’ensemble des ventes et de l’activité des salons.
          </p>
        </div>
        <Link href="/admin/lots" className="secondary-button">
          Gérer les lots <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {indicators.map(({ label, value, icon: Icon }) => (
          <div key={label} className="surface border border-[#DADDD8] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium leading-5 text-gray-500">
                {label}
              </p>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#F1F4E7]">
                <Icon size={18} className="text-[#596844]" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <section
        className="surface overflow-hidden border border-[#D5D9DD]"
        aria-labelledby="sales-title"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D9DD] px-5 py-5 sm:px-6">
          <div>
            <h2 id="sales-title" className="text-lg font-semibold">
              Suivi des ventes
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Prix, échéances et participants par salon.
            </p>
          </div>
          <span className="rounded border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-500">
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
                <tr
                  key={lot.id}
                  className="align-top transition-colors hover:bg-[#F8FAF4]"
                >
                  <td>
                    <span className="font-medium text-gray-900">
                      {lot.title}
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      Lot n°{String(lot.id).padStart(3, "0")}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`inline-flex items-center gap-2 whitespace-nowrap rounded border px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[lot.status]}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-current"
                        aria-hidden="true"
                      />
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
                  <td className="whitespace-nowrap text-gray-600">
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
                      <span className="text-sm text-gray-400">
                        {lot.status === "PENDING"
                          ? "Non démarrée"
                          : "Non renseignée"}
                      </span>
                    )}
                  </td>
                  <td>
                    {lot.bidders.length ? (
                      <div>
                        <p className="mb-3 text-xs font-medium text-gray-500">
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
                      <span className="text-sm text-gray-400">
                        Aucun participant
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {stats.lots.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <Package size={28} className="mx-auto mb-3 text-gray-400" />
                    <p className="font-medium">Aucun lot au catalogue</p>
                    <p className="mt-2 text-sm text-gray-500">
                      Les ventes apparaîtront ici une fois les lots créés.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#D5D9DD] bg-gray-50 px-5 py-3 text-xs text-gray-500">
          Les prix et les participants sont actualisés à partir des données du
          serveur.
        </div>
      </section>
    </main>
  );
}
