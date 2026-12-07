"use client";

import { useState } from "react";
import { Bell, X, Trophy, TrendingUp } from "lucide-react";
import { toast } from "react-toastify";

export function NotificationPreview() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Aperçu des notifications"
        aria-expanded={open}
        aria-controls="notification-examples"
        onClick={() => setOpen(!open)}
        className="rounded border border-gray-200 p-2 hover:bg-gray-50"
      >
        <Bell size={18} />
      </button>
      {open && (
        <section
          id="notification-examples"
          aria-label="Exemples de notifications"
          className="absolute right-0 top-full z-50 mt-3 w-[min(320px,calc(100vw-32px))] rounded-md border border-gray-200 bg-white p-4 shadow-lg"
        >
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-semibold">Notifications</h2>
            <button
              aria-label="Fermer les notifications"
              onClick={() => setOpen(false)}
              className="p-1"
            >
              <X size={16} />
            </button>
          </div>
          <p className="mb-3 text-xs leading-5 text-gray-500">
            Exemples à afficher sur la page courante.
          </p>
          <button
            className="flex w-full gap-3 border-t border-gray-100 py-4 text-left"
            onClick={() => {
              setOpen(false);
              toast.warning(
                "Exemple : vous avez été surenchéri sur « Montre Lip Nautic 1975 » : 200 €.",
              );
            }}
          >
            <TrendingUp size={19} className="mt-1 shrink-0 text-amber-600" />
            <span>
              <span className="block text-sm font-medium">
                Vous avez été surenchéri
              </span>
              <span className="mt-1 block text-xs text-gray-500">
                Montre Lip Nautic 1975 · 200 €
              </span>
            </span>
          </button>
          <button
            className="flex w-full gap-3 border-t border-gray-100 pt-4 text-left"
            onClick={() => {
              setOpen(false);
              toast.success(
                "Exemple : vous avez remporté « Vélo Peugeot PX10 » pour 340 € !",
              );
            }}
          >
            <Trophy size={19} className="mt-1 shrink-0 text-green-600" />
            <span>
              <span className="block text-sm font-medium">
                Vous avez remporté le lot
              </span>
              <span className="mt-1 block text-xs text-gray-500">
                Vélo Peugeot PX10 · 340 €
              </span>
            </span>
          </button>
        </section>
      )}
    </div>
  );
}
