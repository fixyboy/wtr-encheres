"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { FloatingField } from "@/components/auth/floating-field";
import { LotCard } from "@/components/lot-card";
import { demoLots, demoNews } from "@/lib/demo";

export default function Home() {
  const [filter, setFilter] = useState("Tous les lots");
  const [search, setSearch] = useState("");
  const lots = demoLots.filter(
    (lot) =>
      (filter === "Tous les lots" || lot.status === filter) &&
      lot.title
        .toLocaleLowerCase("fr")
        .includes(search.toLocaleLowerCase("fr")),
  );

  return (
    <main className="page-container">
      <section className="mb-9 grid items-center gap-8 overflow-hidden rounded-lg bg-[#E8EDDD] px-6 py-9 sm:px-10 sm:py-10 lg:grid-cols-[1.3fr_1fr] lg:gap-10">
        <div>
          <h1 className="max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
            Des objets qui ont une histoire.
            <span className="mt-3 block -rotate-1">
              <span className="box-decoration-clone bg-[#D7F321] px-2 py-0.5 font-bold not-italic text-[#0A0A0A] [box-shadow:4px_0_0_#D7F321,-4px_0_0_#D7F321]">
                À vous d’écrire la suite.
              </span>
            </span>
          </h1>
          <p className="mt-5 max-w-md leading-7 text-[#59634F]">
            Découvrez les lots et retrouvez les autres passionnés dans les
            salons de vente.
          </p>
          <Link href="#lots" className="primary-button mt-7">
            Découvrir les lots <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="hidden min-w-0 lg:block">
          <Image
            src="/illustrations/encheres-direct.png"
            alt="Enchères en direct : commissaire-priseur, participants connectés et objets de collection"
            width={1254}
            height={1254}
            sizes="(min-width: 1024px) 420px, 100vw"
            priority
            className="mx-auto h-[310px] w-full object-contain xl:h-[340px]"
          />
        </div>
      </section>
      <section id="lots" className="scroll-mt-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="section-title">Les lots à découvrir</h2>
            <p className="mt-1 text-sm text-gray-500">
              {demoLots.length} objets dans cette sélection
            </p>
          </div>
          <FloatingField
            name="search"
            label="Rechercher un lot"
            type="search"
            required={false}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            wrapperClassName="w-full sm:w-72"
          />
        </div>
        <div className="mb-6 flex flex-wrap gap-2">
          {["Tous les lots", "En cours", "À venir", "Terminée"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${filter === item ? "bg-[#0A0A0A] text-white" : "bg-white text-gray-600 hover:bg-gray-200"}`}
            >
              {item === "Terminée" ? "Terminés" : item}
            </button>
          ))}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {lots.map((lot) => (
            <LotCard key={lot.id} lot={lot} />
          ))}
        </div>
        {lots.length === 0 && (
          <p className="surface p-10 text-center text-gray-500">
            Aucun lot ne correspond à votre recherche.
          </p>
        )}
      </section>
      <section className="mt-12">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="section-title">Les dernières actualités</h2>
          <Link
            href="/news"
            className="text-sm font-medium underline-offset-4 hover:underline"
          >
            Tout voir <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {demoNews.slice(0, 2).map((news) => (
            <article key={news.id} className="surface p-6">
              <p className="mb-3 text-xs text-gray-500">
                {news.date} · {news.category}
              </p>
              <h3 className="text-lg font-semibold">{news.title}</h3>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                {news.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
