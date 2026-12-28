"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell, Trophy, TrendingUp, X } from "lucide-react";
import { toast } from "react-toastify";
import type { SseEvents } from "@/shared/events";

type NotificationKind = "outbid" | "won" | "lot-event";
type NotificationItem = {
  id: number;
  lotId: number;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
};

const LOT_EVENT = {
  starting: "commence",
  closing: "se termine bientôt",
  closed: "est terminée",
};

export function Notifications() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [connected, setConnected] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const nextId = useRef(0);
  const unread = items.filter((item) => !item.read).length;

  useEffect(() => {
    const source = new EventSource("/sse/me");

    function addNotification(kind: NotificationKind, lotId: number, title: string, message: string) {
      const item: NotificationItem = {
        id: ++nextId.current,
        kind,
        lotId,
        title,
        message,
        createdAt: new Date().toISOString(),
        read: openRef.current,
      };
      setItems((current) => [item, ...current].slice(0, 50));
      if (kind === "won") toast.success(message);
      else if (kind === "outbid") toast.warning(message);
      else toast.info(message);
    }

    function listen<E extends NotificationKind>(name: E, handler: (data: SseEvents[E]) => void) {
      source.addEventListener(name, (event) => {
        try {
          handler(JSON.parse((event as MessageEvent<string>).data));
        } catch (error) {
          console.error("Notification invalide :", error);
        }
      });
    }

    listen("outbid", ({ lotId, title, amount }) => {
      addNotification("outbid", lotId, "Vous avez été surenchéri", `Vous avez été surenchéri sur « ${title} » : ${amount} €.`);
    });
    listen("won", ({ lotId, title, price }) => {
      addNotification("won", lotId, "Vous avez remporté le lot", `Vous avez remporté « ${title} » pour ${price} € !`);
    });
    listen("lot-event", ({ lotId, title, kind }) => {
      addNotification("lot-event", lotId, "Information sur la vente", `La vente de « ${title} » ${LOT_EVENT[kind]}.`);
    });

    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(false);
    return () => source.close();
  }, []);

  useEffect(() => {
    if (!open) return;

    function closeOutside(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        openRef.current = false;
        setOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        openRef.current = false;
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function close() {
    openRef.current = false;
    setOpen(false);
  }

  function toggle() {
    const nextOpen = !openRef.current;
    openRef.current = nextOpen;
    setOpen(nextOpen);
    if (nextOpen) setItems((current) => current.map((item) => ({ ...item, read: true })));
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`Notifications${unread ? ` : ${unread} non lues` : ""}`}
        aria-expanded={open}
        aria-controls="notification-list"
        onClick={toggle}
        className="relative rounded border border-gray-200 p-2 hover:bg-gray-50"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D7F321] px-1 text-[10px] font-semibold text-black">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <section
          id="notification-list"
          aria-label="Notifications"
          className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-32px))] bg-white p-4 text-[#0A0A0A]"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold">Notifications</h2>
            <button type="button" aria-label="Fermer les notifications" onClick={close} className="p-1">
              <X size={16} />
            </button>
          </div>
          {!connected && <p role="status" className="mb-3 text-xs">Connexion aux notifications en cours…</p>}
          {items.length === 0 ? (
            <p className="py-6 text-sm leading-6">Aucune notification reçue pour le moment.</p>
          ) : (
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {items.map((item) => {
                const Icon = item.kind === "won" ? Trophy : item.kind === "outbid" ? TrendingUp : Bell;
                return (
                  <li key={item.id}>
                    <Link href={`/lots/${item.lotId}`} onClick={close} className="flex gap-3 p-3 hover:bg-[#E8EDDD]">
                      <Icon size={19} className="mt-1 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="mt-1 text-xs leading-5">{item.message}</p>
                        <time dateTime={item.createdAt} className="mt-2 block text-xs">
                          {new Date(item.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                        </time>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
