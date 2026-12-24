"use client";

import Image from "next/image";

import {
  Send,
  ShieldAlert,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";
import { FloatingField } from "@/components/auth/floating-field";
import { useEffect, useState, useRef, type FormEvent, useCallback } from "react";
import { toast } from "react-toastify";
import { getSocket } from "@/lib/socket";
import type {
  LotSummary,
  PublicUser,
  ServerToClientEvents,
  ChatMessage,
} from "@/shared/events";

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]) {
  const unique = new Map<number, ChatMessage>();

  for (const message of [...current, ...incoming]) {
    unique.set(message.id, message);
  }

  return [...unique.values()].sort((a, b) => a.id - b.id);
}
export function RoomPreview({
  lotId,
  onRoomStateChange,
}: {
  lotId: number;
  onRoomStateChange: (joined: boolean, lot?: LotSummary) => void;
}) {
  const [state, setState] = useState<"outside" | "joined" | "kicked">(
    "outside",
  );

  const [members, setMembers] = useState<PublicUser[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  // Cette identité sert uniquement au style des bulles, pas aux permissions.
  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        if (active && typeof data.user?.id === "number")
          setCurrentUserId(data.user.id);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const joined = state === "joined";

  // Seule la discussion défile, pas la page du lot.
  useEffect(() => {
    const chat = chatRef.current;
    if (!joined || !chat) return;

    chat.scrollTo({
      top: chat.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }, [messages, joined]);

  const joinRoom = useCallback(() => {
    const socket = getSocket();

    if (!socket.connected) {
      toast.error("La connexion au serveur n'est pas encore disponible.");
      return;
    }

    socket.emit("room:join", { lotId }, (response) => {
      if (!response.ok) {
        sessionStorage.removeItem(`salon:${lotId}`);

        if (response.reason === "EXCLU") {
          setState("kicked");
        }

        toast.error(response.reason);
        return;
      }

      sessionStorage.setItem(`salon:${lotId}`, "joined");

      setMembers(response.members);

      setMessages((current) => mergeMessages(current, response.messages));

      setState("joined");
      onRoomStateChange(true, response.lot);
      toast.success("Vous avez rejoint le salon.");
    });
  }, [lotId, onRoomStateChange]);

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
      setMessages([]);
      setSending(false);
      setState("outside");
    }

    socket.on("connect_error", connectionError);
    socket.on("room:members", updateMembers);
    socket.on("disconnect", disconnected);

    const receiveMessage: ServerToClientEvents["chat:message"] = (data) => {
      if (data.lotId === lotId) {
        setMessages((current) => mergeMessages(current, [data.message]));
      }
    };

    socket.on("chat:message", receiveMessage);

    function restoreRoom() {
      if (sessionStorage.getItem(`salon:${lotId}`) === "joined") {
        joinRoom();
      }
    }

    socket.on("connect", restoreRoom);
    if (socket.connected) {
      restoreRoom();
    } else {
      socket.connect();
    }

    return () => {
      socket.emit("room:leave", { lotId });

      socket.off("connect_error", connectionError);
      socket.off("room:members", updateMembers);
      socket.off("disconnect", disconnected);
      socket.off("chat:message", receiveMessage);
      socket.off("connect", restoreRoom);
    };
  }, [lotId, joinRoom]);

  useEffect(() => {
    onRoomStateChange(state === "joined");
  }, [onRoomStateChange, state]);

  function leaveRoom() {
    sessionStorage.removeItem(`salon:${lotId}`);

    getSocket().emit("room:leave", { lotId });

    setMembers([]);
    setMessages([]);
    setState("outside");
  }
  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (sending) return;

    const content = text.trim();
    const socket = getSocket();

    if (!socket.connected || !joined) {
      toast.error("Rejoignez le salon avant d'envoyer un message.");
      return;
    }

    if (!content || content.length > 1000) {
      toast.error("Le message doit contenir entre 1 et 1000 caractères.");
      return;
    }

    setSending(true);

    socket.emit("chat:send", { lotId, text: content }, (response) => {
      setSending(false);

      if (!response.ok) {
        toast.error(response.reason);
        return;
      }

      setText("");
    });
  }

  return (
    <section
      id="salon"
      aria-labelledby="room-title"
      className="surface scroll-mt-24 overflow-hidden"
    >
      <div className="flex items-center justify-between gap-4   px-5 py-5">
        <div>
          <h2 id="room-title" className="text-lg font-semibold">
            Salon du lot
          </h2>
          <p className="mt-1 text-xs text-[#0A0A0A]">
            Lot n°{String(lotId).padStart(3, "0")}
          </p>
        </div>
        {joined && (
          <button
            type="button"
            className="text-sm text-[#0A0A0A] underline underline-offset-4 hover:text-black"
            onClick={leaveRoom}
          >
            Quitter
          </button>
        )}
      </div>

      {state === "outside" && (
        <div className="flex min-h-[420px] flex-col items-center justify-center px-6 py-10 text-center">
          <Image
            src="/illustrations/salon-icone.png"
            alt=""
            width={1287}
            height={1222}
            sizes="96px"
            className="mb-5 h-24 w-24 object-contain"
          />
          <h3 className="text-lg font-semibold">Rejoindre le salon</h3>
          <p className="mt-2 max-w-xs text-sm leading-6 text-[#0A0A0A]">
            Discutez de ce lot avec les autres participants à la vente.
          </p>
          <button
            type="button"
            className="primary-button mt-5"
            onClick={joinRoom}
          >
            Rejoindre le salon
          </button>
        </div>
      )}

      {state === "kicked" && (
        <div
          role="status"
          className="flex min-h-[420px] flex-col items-center justify-center px-6 py-10 text-center"
        >
          <ShieldAlert
            size={30}
            className="mb-5 text-red-500"
            aria-hidden="true"
          />
          <h3 className="text-lg font-semibold">Accès au salon retiré</h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[#0A0A0A]">
            Le commissaire-priseur vous a exclu de ce salon. Vous ne pouvez plus
            le rejoindre, envoyer de message ou enchérir.
          </p>
          <button
            type="button"
            disabled
            className="secondary-button mt-5 cursor-not-allowed opacity-50"
          >
            Accès bloqué
          </button>
        </div>
      )}

      {joined && (
        <div>
          <details className="group  ">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-xs text-[#0A0A0A] [&::-webkit-details-marker]:hidden">
              <span>
                {members.length} participant{members.length > 1 ? "s" : ""}
              </span>
              <ChevronDown
                size={15}
                className="transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 px-5 pb-4">
              {members.length ? (
                members.map((user) => (
                  <li key={user.id} className="text-xs text-[#0A0A0A]">
                    {user.name}
                    {user.id === currentUserId ? " (vous)" : ""}
                  </li>
                ))
              ) : (
                <li className="text-xs text-[#0A0A0A]">
                  Aucun autre enchérisseur dans le salon.
                </li>
              )}
            </ul>
          </details>

          <div
            ref={chatRef}
            role="log"
            aria-label="Messages du salon"
            aria-relevant="additions"
            className="h-[420px] overflow-y-auto overscroll-contain bg-[#E8EDDD] px-4 py-5 sm:px-5"
          >
            {messages.length ? (
              <div className="space-y-3">
                {messages.map((message) => {
                  const mine = message.user.id === currentUserId;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${mine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`min-w-0 max-w-[85%] px-3 py-2 sm:max-w-[80%] ${mine ? "rounded-lg rounded-br-[2px] bg-[#D7F321]" : "rounded-lg rounded-bl-[2px]  bg-white"}`}
                      >
                        {!mine && (
                          <p className="mb-1 text-xs font-medium text-[#0A0A0A]">
                            {message.user.name}
                          </p>
                        )}
                        <p className="whitespace-pre-wrap text-sm leading-6 text-[#0A0A0A] [overflow-wrap:anywhere]">
                          {message.text}
                        </p>
                        <time
                          dateTime={message.createdAt}
                          className="mt-1 block text-right text-[10px] tabular-nums text-[#0A0A0A]"
                        >
                          {new Date(message.createdAt).toLocaleTimeString(
                            "fr-FR",
                            { hour: "2-digit", minute: "2-digit" },
                          )}
                        </time>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="text-sm font-medium text-[#0A0A0A]">
                  Aucun message pour le moment
                </p>
                <p className="mt-2 text-xs text-[#0A0A0A]">
                  Commencez la discussion.
                </p>
              </div>
            )}
          </div>

          <form
            onSubmit={sendMessage}
            className="flex items-center gap-3   bg-white p-3 sm:p-4"
          >
            <FloatingField
              name="message"
              label="Écrire un message…"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={1000}
              disabled={sending}
              wrapperClassName="min-w-0 flex-1"
            />
            <button
              type="submit"
              disabled={sending || !text.trim()}
              aria-label="Envoyer le message"
              aria-busy={sending}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#D7F321] text-black transition-colors hover:bg-[#C8E51B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sending ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Send size={18} aria-hidden="true" />
              )}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
