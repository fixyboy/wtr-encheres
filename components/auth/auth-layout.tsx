import Link from "next/link";
import { ArrowLeft, Gavel } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthLayout({ title, description, children }: Props) {
  return (
    <main className="min-h-screen bg-[#f7f5f0] text-slate-900 lg:grid lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#102b35] p-12 text-white lg:flex">
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -right-24 h-[420px] w-[420px] rounded-full border border-white/10"
        />

        <Link href="/" className="relative flex w-fit items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c7a86c]/40">
            <Gavel className="h-5 w-5 text-[#c7a86c]" />
          </span>
          <span className="text-lg font-semibold tracking-wide">
            Enchères en direct
          </span>
        </Link>

        <div className="relative max-w-lg py-16">
          <p className="mb-6 text-xs font-medium uppercase tracking-[0.3em] text-[#c7a86c]">
            Le plaisir des belles découvertes
          </p>

          <h2 className="font-serif text-5xl leading-tight xl:text-6xl">
            Des objets singuliers.
            <br />
            Des moments décisifs.
          </h2>

          <p className="mt-6 max-w-sm text-base leading-7 text-slate-300">
            Découvrez les lots, échangez avec les participants et vivez
            chaque vente en temps réel.
          </p>

          <div className="mt-10 h-px w-16 bg-[#c7a86c]" />
        </div>

        <p className="relative text-xs text-slate-400">
          Projet étudiant · Web Temps Réel · ESGI
        </p>
      </aside>

      <section className="flex min-h-screen flex-col px-6 py-8 sm:px-12">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 text-sm text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à l’accueil
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <div className="mb-8">
            <span className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#102b35] lg:hidden">
              <Gavel className="h-6 w-6 text-[#c7a86c]" />
            </span>

            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#826636]">
              Votre espace personnel
            </p>

            <h1 className="font-serif text-4xl tracking-tight">{title}</h1>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              {description}
            </p>
          </div>

          {children}
        </div>

        <p className="text-center text-xs text-slate-500">
          Enchères en direct · Projet ESGI
        </p>
      </section>
    </main>
  );
}

// Classes communes aux deux formulaires.
export const inputClass =
  "mt-2 block h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#102b35] focus:ring-4 focus:ring-[#102b35]/10 disabled:opacity-60";

export const buttonClass =
  "flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#102b35] px-4 text-sm font-semibold text-white transition hover:bg-[#1b414e] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#102b35]/20 disabled:cursor-wait disabled:opacity-60";
  