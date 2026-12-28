"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { toast } from "react-toastify";
import { Notifications } from "@/components/notifications/notifications";
import type { PublicUser } from "@/shared/events";

export default function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<PublicUser | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then(async (response) => {
        const data = response.ok ? await response.json() : null;
        if (active) setUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) return toast.error("Déconnexion impossible.");
      window.location.replace(new URL("/login", window.location.origin).href);
    } catch {
      toast.error("Impossible de contacter le serveur.");
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.14)]">
      <nav className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Enchères — Accueil" className="shrink-0">
          <Image
            src="/logo-encheres-citron.png"
            alt="Enchères"
            width={210}
            height={70}
            priority
            className="h-auto w-32 sm:w-40"
          />
        </Link>
        <div className="flex items-center gap-5 text-sm font-medium sm:gap-7">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={
              pathname === "/"
                ? "underline decoration-[#D7F321] decoration-4 underline-offset-8"
                : "hover:underline underline-offset-8"
            }
          >
            Les lots
          </Link>
          <Link
            href="/news"
            aria-current={pathname === "/news" ? "page" : undefined}
            className={
              pathname === "/news"
                ? "underline decoration-[#D7F321] decoration-4 underline-offset-8"
                : "hover:underline underline-offset-8"
            }
          >
            Actualités
          </Link>
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="hover:underline">
              Administration
            </Link>
          )}
        </div>
        <div className="ml-auto flex items-center gap-4 text-sm">
          {user && <Notifications key={user.id} />}
          {user ? (
            <>
              <span className="hidden text-gray-500 sm:inline">
                {user.name}
              </span>
              <button
                onClick={logout}
                aria-label="Se déconnecter"
                className="rounded border border-gray-200 p-2 hover:bg-gray-50"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="font-medium hover:underline">
                Connexion
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-[#D7F321] px-3 py-2 font-semibold"
              >
                Inscription
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
