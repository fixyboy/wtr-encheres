"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SseEvents } from "@/shared/events";

type News = SseEvents["news"];

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const source = new EventSource("/sse/news");

    function addNews(articles: News[]) {
      setNews((current) => {
        const unique = new Map<number, News>();

        [...current, ...articles].forEach((article) => {
          unique.set(article.id, article);
        });

        return [...unique.values()].sort((a, b) => b.id - a.id);
      });
    }

    async function loadNews() {
      try {
        const response = await fetch("/api/news", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Impossible de charger les actualités.");
        }

        const articles: News[] = await response.json();

        if (controller.signal.aborted) return;

        addNews(articles);
        setError("");
      } catch {
        if (!controller.signal.aborted) {
          setError("Impossible de charger les actualités.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    source.addEventListener("news", (event) => {
      try {
        const article: News = JSON.parse(event.data);
        addNews([article]);
      } catch {
        console.error("Actualité reçue dans un format invalide.");
      }
    });

    source.onopen = () => {
      void loadNews();
    };

    void loadNews();

    return () => {
      controller.abort();
      source.close();
    };
  }, []);

  return (
    <main className="page-container text-[#0A0A0A]">
      <header className="mb-10 flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="page-title">Actualités</h1>
          <p className="mt-3 max-w-xl text-sm leading-7">
            Les annonces et les informations du commissaire-priseur.
          </p>
        </div>

        <Link
          href="/"
          className="mt-1 text-sm font-medium underline underline-offset-4"
        >
          Voir les lots →
        </Link>
      </header>

      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16">
        <section
          aria-label="Annonces du commissaire-priseur"
          aria-busy={loading}
          className="min-w-0 space-y-10"
        >
          {loading && <p>Chargement des actualités…</p>}

          {error && <p role="alert">{error}</p>}

          {!loading && !error && news.length === 0 && (
            <p>Aucune actualité publiée pour le moment.</p>
          )}

          {news.map((article) => (
            <article key={article.id} className="surface p-5 sm:p-6">
              <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded bg-[#D7F321] px-2 py-1 font-medium">
                  Annonce
                </span>

                <time dateTime={article.createdAt}>
                  {new Date(article.createdAt).toLocaleDateString("fr-FR")}
                </time>
              </div>

              <h2 className="text-xl font-semibold leading-snug tracking-tight">
                {article.title}
              </h2>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">
                {article.body}
              </p>
            </article>
          ))}
        </section>

        <aside className="lg:sticky lg:top-24">
          <div className="bg-[#E8EDDD] p-5">
            <h2 className="text-base font-semibold">Au fil des ventes</h2>

            <p className="mt-3 text-sm leading-7">
              Prochains lots, annonces et informations pratiques : retrouvez ici
              les nouvelles des ventes.
            </p>

            <Link
              href="/"
              className="mt-5 inline-block text-sm font-medium underline underline-offset-4"
            >
              Découvrir les lots →
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}