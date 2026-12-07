import { Newspaper } from "lucide-react";
import { demoNews } from "@/lib/demo";

export default function NewsPage() {
  return (
    <main className="page-container">
      <div className="mb-8">
        <p className="mb-2 text-sm text-gray-500">Le journal des ventes</p>
        <h1 className="page-title">Actualités</h1>
        <p className="mt-3 text-gray-600">
          Les annonces et les informations du commissaire-priseur.
        </p>
      </div>
      <div className="preview-note">
        Aperçu du fil · Annonces d’exemple, diffusion en direct à venir.
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          {demoNews.map((news) => (
            <article className="surface p-6 sm:p-8" key={news.id}>
              <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                <span className="rounded bg-[#D7F321]/30 px-2 py-1 font-medium text-black">
                  {news.category}
                </span>
                <span>{news.date}</span>
              </div>
              <h2 className="text-xl font-semibold">{news.title}</h2>
              <p className="mt-4 leading-7 text-gray-600">{news.body}</p>
            </article>
          ))}
        </div>
        <aside className="surface h-fit p-6">
          <Newspaper className="mb-4" size={24} />
          <h2 className="font-semibold">L’essentiel des ventes</h2>
          <p className="mt-3 text-sm leading-6 text-gray-600">
            Retrouvez ici les prochaines ventes, les nouveaux lots et les
            annonces importantes.
          </p>
        </aside>
      </div>
    </main>
  );
}
