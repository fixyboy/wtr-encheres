"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, ExternalLink } from "lucide-react";
import { toast } from "react-toastify";
import { getSocket } from "@/lib/socket";
import type { PublicUser, SseEvents } from "@/shared/events";

type Lot = SseEvents["stats"]["lots"][number];

const statuses = {
  PENDING: "À venir",
  OPEN: "En cours",
  CLOSED: "Terminée",
};

export default function AdminRoomsPage() {
  const [lots, setLots] = useState<Lot[]>([]);
  const [lotId, setLotId] = useState<number | null>(null);
  const [members, setMembers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");
  const [roomError, setRoomError] = useState("");

  const lot = lots.find((item) => item.id === lotId);

  // Récupérer les vrais lots.
  useEffect(() => {
    const controller = new AbortController();

    async function loadLots() {
      try {
        const response = await fetch("/api/admin/dashboard", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Impossible de charger les salons.");
        }

        const data: SseEvents["stats"] = await response.json();

        setLots(data.lots);
        setLotId(data.lots[0]?.id ?? null);
      } catch {
        if (!controller.signal.aborted) {
          setError("Impossible de charger les salons.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadLots();

    return () => controller.abort();
  }, []);

  // Rejoindre le salon sélectionné et écouter les participants.
  useEffect(() => {
    if (lotId === null) return;

    const socket = getSocket();
    let active = true;

    setMembers([]);
    setJoining(true);
    setRoomError("");

    function joinRoom() {
      setJoining(true);
      setRoomError("");

      socket.emit("room:join", { lotId: lotId! }, (response) => {
        if (!active) return;

        setJoining(false);

        if (!response.ok) {
          setRoomError(response.reason);
          return;
        }

        setMembers(response.members);
      });
    }

    function updateMembers(data: {
      lotId: number;
      members: PublicUser[];
    }) {
      if (data.lotId === lotId) {
        setMembers(data.members);
      }
    }

    function handleDisconnect() {
      setMembers([]);
      setJoining(true);
      setRoomError("Connexion interrompue. Reconnexion en cours…");
    }

    function handleConnectionError() {
      setJoining(false);
      setRoomError("Impossible de se connecter au salon.");
    }

    socket.on("connect", joinRoom);
    socket.on("room:members", updateMembers);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectionError);

    if (socket.connected) {
      joinRoom();
    } else {
      socket.connect();
    }

    return () => {
      active = false;

      socket.off("connect", joinRoom);
      socket.off("room:members", updateMembers);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectionError);

      if (socket.connected) {
        socket.emit("room:leave", { lotId });
      }
    };
  }, [lotId]);

  function selectRoom(id: number) {
    if (id === lotId) return;

    setMembers([]);
    setRoomError("");
    setJoining(true);
    setLotId(id);
  }

  function excludeMember(member: PublicUser) {
    if (lotId === null) return;

    if (!window.confirm(`Exclure ${member.name} de ce salon ?`)) {
      return;
    }

    const socket = getSocket();

    if (!socket.connected) {
      toast.error("La connexion au salon est interrompue.");
      return;
    }

    socket.emit(
      "mod:kick",
      { lotId, userId: member.id },
      (response) => {
        if (!response.ok) {
          toast.error(response.reason);
          return;
        }

        toast.success(`${member.name} a été exclu du salon.`);
      },
    );
  }

  return (
    <main>
      <h1 className="page-title">Supervision des salons</h1>

      <p className="mb-6 mt-2 text-[#0A0A0A]">
        Consultez les participants et modérez les échanges.
      </p>

      {loading ? (
        <p>Chargement des salons…</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : lots.length === 0 ? (
        <p>Aucun salon disponible pour le moment.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="surface h-fit p-4">
            <h2 className="mb-4 text-lg font-semibold">
              Salons des lots
            </h2>

            <div className="space-y-2">
              {lots.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectRoom(item.id)}
                  aria-pressed={item.id === lotId}
                  className={`w-full p-3 text-left ${
                    item.id === lotId
                      ? "bg-[#D7F321]"
                      : "hover:bg-[#E8EDDD]"
                  }`}
                >
                  <span className="block text-sm font-medium">
                    {item.title}
                  </span>

                  <span className="mt-1 block text-xs text-[#0A0A0A]">
                    {statuses[item.status]}
                  </span>
                </button>
              ))}
            </div>
          </aside>

          {lot && (
            <section className="surface min-w-0 p-6">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">
                    {lot.title}
                  </h2>

                  {!joining && !roomError && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-[#0A0A0A]">
                      <Users size={16} />
                      {members.length} participant
                      {members.length > 1 ? "s" : ""} connecté
                      {members.length > 1 ? "s" : ""}
                    </p>
                  )}
                </div>

                <Link
                  href={`/lots/${lot.id}#salon`}
                  className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
                >
                  Voir le salon <ExternalLink size={15} />
                </Link>
              </div>

              {roomError ? (
                <p role="alert" className="py-12 text-center">
                  {roomError}
                </p>
              ) : joining ? (
                <p className="py-12 text-center">
                  Connexion au salon…
                </p>
              ) : members.length > 0 ? (
                <div className="space-y-1">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <span className="font-medium">
                        {member.name}
                      </span>

                      <button
                        type="button"
                        onClick={() => excludeMember(member)}
                        className="py-2 text-sm font-medium text-red-600 underline underline-offset-4"
                      >
                        Exclure
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-[#0A0A0A]">
                  Aucun participant dans ce salon.
                </p>
              )}
            </section>
          )}
        </div>
      )}
    </main>
  );
}