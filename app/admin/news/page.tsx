"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import {
  FloatingField,
  FloatingTextarea,
} from "@/components/auth/floating-field";
import type { SseEvents } from "@/shared/events";

type News = SseEvents["news"];

export default function AdminNewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Charger les annonces déjà enregistrées.
  useEffect(() => {
    let active = true;

    async function loadNews() {
      try {
        const response = await fetch("/api/news");

        if (!response.ok) {
          throw new Error("Chargement impossible.");
        }

        const data = await response.json();

        if (active) {
          setNews(data);
        }
      } catch {
        if (active) {
          setLoadError(true);
          toast.error("Impossible de charger les actualités.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadNews();

    return () => {
      active = false;
    };
  }, []);

  // Envoyer une nouvelle annonce au serveur.
  async function publishNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (publishing || loading) return;

    if (!title.trim() || !body.trim()) {
      toast.error("Remplissez le titre et le contenu.");
      return;
    }

    setPublishing(true);

    try {
      const response = await fetch("/api/news", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, body }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error ?? "Publication impossible.");
        return;
      }

      setNews((current) => [data, ...current]);

      setTitle("");
      setBody("");

      toast.success("L'actualité a été publiée.");
    } catch {
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setPublishing(false);
    }
  }

  async function deleteNews(id: number) {
    if (deletingId !== null) return;

    if (!window.confirm("Supprimer définitivement cette actualité ?")) {
      return;
    }

    setDeletingId(id);

    try {
      const response = await fetch(`/api/news/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Impossible de supprimer cette actualité.");
      }

      setNews((current) => current.filter((article) => article.id !== id));

      toast.success("Actualité supprimée.");
    } catch {
      toast.error("Impossible de supprimer cette actualité.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="text-[#0A0A0A]">
      <header className="mb-10 flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="page-title">Publication d’actualités</h1>
          <p className="mt-3 max-w-xl text-sm leading-7">
            Partagez les informations des ventes avec les enchérisseurs.
          </p>
        </div>
        <Link
          href="/news"
          className="mt-1 text-sm font-medium underline underline-offset-4"
        >
          Voir les actualités →
        </Link>
      </header>

      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
        <form onSubmit={publishNews} className="surface min-w-0 space-y-5 p-6">
          <h2 className="mb-6 text-lg font-semibold">Nouvelle annonce</h2>
          <FloatingField
            name="title"
            label="Titre de l’annonce"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={150}
            disabled={loading || publishing}
          />
          <FloatingTextarea
            name="body"
            label="Contenu de l’annonce"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={5000}
            rows={7}
            disabled={loading || publishing}
          />
          <button
            type="submit"
            disabled={loading || publishing}
            aria-label={
              publishing ? "Publication en cours" : "Publier l’annonce"
            }
            aria-busy={publishing}
            className="primary-button min-w-40"
          >
            {publishing ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              "Publier l’annonce"
            )}
          </button>
        </form>

        <section className="min-w-0" aria-labelledby="recent-news-title">
          <h2 id="recent-news-title" className="mb-6 text-lg font-semibold">
            Dernières annonces
          </h2>
          {loading ? (
            <div
              role="status"
              aria-label="Chargement des annonces"
              className="flex justify-center py-10"
            >
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            </div>
          ) : (
            <>
              {loadError && (
                <p role="alert" className="mb-4 text-sm text-red-600">
                  Les anciennes annonces n’ont pas pu être chargées.
                </p>
              )}
              {!loadError && news.length === 0 && (
                <p className="py-8 text-sm">
                  Aucune actualité publiée pour le moment.
                </p>
              )}
              <div className="space-y-8">
                {news.map((item) => (
                  <article key={item.id} className="surface p-5">
                    <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
                      <span className="rounded bg-[#D7F321] px-2 py-1 font-medium">
                        Annonce
                      </span>
                      <time dateTime={item.createdAt}>
                        {new Date(item.createdAt).toLocaleString("fr-FR")}
                      </time>
                    </div>
                    <h3 className="text-xl font-semibold leading-snug tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">
                      {item.body}
                    </p>
                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => deleteNews(item.id)}
                        disabled={deletingId !== null}
                        className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === item.id ? "Suppression…" : "Supprimer"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
