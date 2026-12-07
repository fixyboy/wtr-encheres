"use client";

// Fouad · US12 — L'espace administrateur : un menu, et des pages réservées au commissaire-priseur.
// Les données sont déjà protégées par le serveur (requireAdmin) ; ici, on évite juste d'afficher l'espace admin
// à quelqu'un qui n'y a pas droit.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [allowed, setAllowed] = useState<boolean | null>(null); // null = on vérifie encore

  useEffect(() => {
    fetch("/api/admin/check")
      .then((res) => setAllowed(res.ok))
      .catch(() => setAllowed(false));
  }, []);

  if (allowed === null)
    return (
      <div role="status" className="flex justify-center p-16">
        <LoaderCircle className="animate-spin" aria-label="Chargement" />
      </div>
    );

  if (!allowed) {
    return (
      <main className="surface mx-auto my-16 max-w-md space-y-4 p-8 text-center">
        <p>Cette page est réservée au commissaire-priseur.</p>
        <Link href="/login" className="underline">
          Se connecter
        </Link>
      </main>
    );
  }

  return (
    <div className="page-container">
      <header className="mb-8">
        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Espace commissaire-priseur
        </p>
        <nav className="surface flex flex-wrap gap-1 p-2 text-sm">
          {[
            { href: "/admin", label: "Tableau de bord" },
            { href: "/admin/lots", label: "Lots" },
            { href: "/admin/news", label: "Actualités" },
            { href: "/admin/rooms", label: "Salons" },
          ].map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded px-4 py-3 font-medium ${active ? "bg-[#D7F321] text-black" : "text-gray-500 hover:bg-gray-50"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      {children}
    </div>
  );
}
