"use client";

import { Users, Send, ShieldAlert, MessageSquare } from "lucide-react";
import { FloatingField } from "@/components/auth/floating-field";
import { PreviewForm } from "@/components/preview-form";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getSocket } from "@/lib/socket";
import type {
  PublicUser,
  ServerToClientEvents,
} from "@/shared/events";

export function RoomPreview({ lotId }: { lotId: number }) {
  const [state, setState] = useState<"outside" | "joined" | "kicked">(
    "outside",
  );

  const [members, setMembers] = useState<PublicUser[]>([]);

  const joined = state === "joined";

  useEffect(() => {
  const socket = getSocket();

  function connectionError() {
    toast.error("Connexion impossible. Vérifiez que vous êtes connecté.");
  }

  const updateMembers: ServerToClientEvents["room:members"] = (data) => {
    if (data.lotId === lotId) {
      setMembers(data.members);
    }
  };

  function disconnected() {
    setMembers([]);
    setState("outside");
  }

  socket.on("connect_error", connectionError);
  socket.on("room:members", updateMembers);
  socket.on("disconnect", disconnected);

  socket.connect();

  return () => {
    socket.emit("room:leave", { lotId });

    socket.off("connect_error", connectionError);
    socket.off("room:members", updateMembers);
    socket.off("disconnect", disconnected);
  };
}, [lotId]);

  const messages =
    state === "joined"
      ? [
        {
          name: "Alice",
          time: "14:02",
          text: "Bonjour, peut-on avoir des précisions sur l’état de cet objet ?",
        },
        {
          name: "Commissaire-priseur",
          time: "14:03",
          text: "Bonjour Alice, les informations sur l’état du lot sont indiquées dans sa description.",
        },
      ]
      : [];


  function joinRoom() {
    const socket = getSocket();

    if (!socket.connected) {
      toast.error("La connexion au serveur n'est pas encore disponible.");
      return;
    }

    socket.emit("room:join", { lotId }, (response) => {
      if (!response.ok) {
        if (response.reason === "EXCLU") {
          setState("kicked");
        }

        toast.error(response.reason);
        return;
      }

    
     
      setMembers(response.members);
      setState("joined");
      toast.success("Vous avez rejoint le salon.");
    });
  }

  function leaveRoom() {
    getSocket().emit("room:leave", { lotId });
    setMembers([]);
    setState("outside");
  }

  return (
    <section id="salon" className="mt-10 scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2 className="section-title">Le salon du lot</h2>
        {joined && (
          <button
            className="text-sm underline underline-offset-4"
            onClick={leaveRoom}
          >
            Quitter le salon
          </button>
        )}
      </div>
      {state === "outside" && (
        <div className="surface p-8 text-center">
          <MessageSquare className="mx-auto mb-4 text-gray-500" />
          <h3 className="text-lg font-semibold">Rejoignez la discussion</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Échangez avec les participants et consultez les messages du salon de
            ce lot.
          </p>
          <button
            className="primary-button mt-5"
            onClick={joinRoom}
          >
            Rejoindre le salon
          </button>
        </div>
      )}
      {state === "kicked" && (
        <div role="status" className="surface border-l-4 border-red-500 p-8">
          <ShieldAlert className="mb-4 text-red-600" />
          <h3 className="text-lg font-semibold">
            Vous avez été exclu de ce salon
          </h3>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            Le commissaire-priseur a retiré votre accès. Vous ne pouvez plus
            rejoindre le salon, écrire de message ou enchérir.
          </p>
          <button
            disabled
            className="secondary-button mt-5 cursor-not-allowed opacity-50"
          >
            Accès au salon bloqué
          </button>
          <p className="mt-3 text-xs text-gray-400">
            État d’exemple : aucune exclusion réelle.
          </p>
        </div>
      )}
      {joined && (
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <div className="surface flex flex-col">
            <div className="border-b border-gray-100 px-6 py-4 font-medium">
              Discussion{" "}
              <span className="ml-2 text-xs font-normal text-gray-500">
                Exemple
              </span>
            </div>
            <div className="min-h-64 space-y-6 p-6">
              {messages.length ? (
                messages.map((message) => (
                  <div key={message.name}>
                    <p className="text-sm font-semibold">
                      {message.name}
                      <span className="ml-3 text-xs font-normal text-gray-400">
                        {message.time}
                      </span>
                    </p>
                    <p className="mt-1 text-sm leading-6 text-gray-600">
                      {message.text}
                    </p>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center">
                  <MessageSquare className="mx-auto mb-3 text-gray-400" />
                  <p className="font-medium">La discussion commence ici</p>
                  <p className="mt-2 text-sm text-gray-500">
                    Aucun message pour le moment.
                  </p>
                </div>
              )}
            </div>
            <PreviewForm className="mt-auto flex gap-3 border-t border-gray-100 p-4">
              <FloatingField
                name="message"
                label="Écrire un message…"
                maxLength={1000}
                wrapperClassName="min-w-0 flex-1"
              />
              <button
                aria-label="Envoyer le message"
                className="primary-button px-4"
              >
                <Send size={18} />
              </button>
            </PreviewForm>
          </div>
          <aside className="surface p-6">
            <h3 className="flex items-center gap-2 font-semibold">
              <Users size={18} />
              Participants{" "}
              <span className="ml-auto text-sm text-gray-500">
                {members.length}
              </span>
            </h3>
            <p className="mb-5 mt-1 text-xs text-gray-500">Liste d’exemple</p>
            {members.length ? (
             members.map((user) => (
                <div key={user.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-medium">
                    {user.name.charAt(0)}
                  </span>

                  <span className="text-sm">{user.name}</span>
                </div>
              ))
            ) : (
              <p className="py-6 text-sm leading-6 text-gray-500">
                Aucun autre enchérisseur dans le salon.
              </p>
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
