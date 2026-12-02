"use client";

// Fouad · US16 — Les notifications en direct (SSE), sur toutes les pages : monté dans app/layout.tsx, le flux reste
// ouvert quand on change de page. Le serveur n'envoie sur /sse/me que les notifications de l'utilisateur connecté.
// Le flux s'ouvre au chargement de la page : après la connexion, il faut recharger la page (window.location).
import { useState } from "react";
import { useEventSource } from "@/lib/use-event-source";

const LOT_EVENT = { starting: "commence", closing: "se termine bientôt", closed: "est terminée" };

let nextId = 0;

export function Notifications() {
  const [messages, setMessages] = useState<{ id: number; text: string }[]>([]);

  // Affiche un message pendant 6 secondes.
  function show(text: string) {
    const id = ++nextId;
    setMessages((list) => [...list, { id, text }]);
    setTimeout(() => setMessages((list) => list.filter((m) => m.id !== id)), 6000);
  }

  useEventSource("/sse/me", {
    outbid: ({ title, amount }) => show(`Vous avez été surenchéri sur « ${title} » : ${amount} €.`),
    won: ({ title, price }) => show(`Vous avez remporté « ${title} » pour ${price} € !`),
    "lot-event": ({ title, kind }) => show(`La vente de « ${title} » ${LOT_EVENT[kind]}.`),
  });

  return (
    <div className="fixed right-4 bottom-4 z-50 flex w-80 flex-col gap-2">
      {messages.map((m) => (
        <div key={m.id} className="rounded-lg border bg-background p-3 text-sm shadow">
          {m.text}
        </div>
      ))}
    </div>
  );
}
