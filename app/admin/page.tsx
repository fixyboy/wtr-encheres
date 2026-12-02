"use client";

// Fouad · US13 + US14 + US15 — Le tableau de bord du commissaire-priseur.
//   US13 : l'état de départ vient de l'API REST (GET /api/admin/dashboard).
//   US14 : ensuite, chaque changement arrive par SSE (/sse/admin, événement « stats »), sans recharger la page.
//   US15 : un bouton « Exclure » à côté de chaque enchérisseur (WebSocket, il faut donc ouvrir socket.io).
import { useEffect, useState } from "react";
import { KickButton } from "@/components/admin/kick-button";
import { getSocket } from "@/lib/socket";
import { useEventSource } from "@/lib/use-event-source";
import type { SseEvents } from "@/shared/events";

const STATUS = { PENDING: "En attente", OPEN: "En cours", CLOSED: "Terminée" };

export default function DashboardPage() {
  const [stats, setStats] = useState<SseEvents["stats"] | null>(null);

  // US13 : les données de départ
  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((res) => res.json())
      .then(setStats);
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

  if (!stats) return <p>Chargement…</p>;

  return (
    <main className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Tableau de bord</h1>
      <p>{stats.connectedUsers} personne(s) connectée(s) en ce moment</p>

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="py-2">Lot</th>
            <th>Statut</th>
            <th>Prix courant</th>
            <th>Fin</th>
            <th>Enchérisseurs dans la salle</th>
          </tr>
        </thead>
        <tbody>
          {stats.lots.map((lot) => (
            <tr key={lot.id} className="border-b align-top">
              <td className="py-2">{lot.title}</td>
              <td>{STATUS[lot.status]}</td>
              <td>{lot.currentPrice} €</td>
              <td>{lot.endsAt ? new Date(lot.endsAt).toLocaleTimeString("fr-FR") : "–"}</td>
              <td className="py-2">
                <strong>{lot.bidders.length}</strong>
                <ul className="flex flex-col gap-1">
                  {lot.bidders.map((user) => (
                    <li key={user.id} className="flex items-center gap-2">
                      {user.name} <KickButton lotId={lot.id} user={user} />
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
