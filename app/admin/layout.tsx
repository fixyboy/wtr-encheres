"use client";

// Fouad · US12 — L'espace administrateur : un menu, et des pages réservées au commissaire-priseur.
// Les données sont déjà protégées par le serveur (requireAdmin) ; ici, on évite juste d'afficher l'espace admin
// à quelqu'un qui n'y a pas droit.
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [allowed, setAllowed] = useState<boolean | null>(null); // null = on vérifie encore

  useEffect(() => {
    fetch("/api/admin/check")
      .then((res) => setAllowed(res.ok))
      .catch(() => setAllowed(false));
  }, []);

  if (allowed === null) return <p className="p-8">Chargement…</p>;

  if (!allowed) {
    return (
      <main className="p-8">
        <p>Cette page est réservée au commissaire-priseur.</p>
        <Link href="/login" className="underline">
          Se connecter
        </Link>
      </main>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-8 flex flex-wrap items-center gap-6 border-b pb-4">
        <strong>Espace commissaire-priseur</strong>
        <nav className="flex gap-4 text-sm">
          <Link href="/admin">Tableau de bord</Link>
          <Link href="/admin/lots">Lots</Link>
          <Link href="/admin/news">Actualités</Link>
          <Link href="/admin/rooms">Salons</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
