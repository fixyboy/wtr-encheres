import {
  FloatingField,
  FloatingTextarea,
} from "@/components/auth/floating-field";
import { PreviewForm } from "@/components/preview-form";
import { demoNews } from "@/lib/demo";
export default function AdminNewsPage() {
  return (
    <main>
      <h1 className="page-title">Publication d’actualités</h1>
      <p className="mb-6 mt-2 text-gray-500">
        Partagez les informations des ventes avec les enchérisseurs.
      </p>
      <div className="preview-note">
        Aperçu · La publication et la diffusion SSE ne sont pas encore
        branchées.
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <PreviewForm className="surface h-fit space-y-5 p-6">
          <h2 className="text-lg font-semibold">Nouvelle annonce</h2>
          <FloatingField
            name="title"
            label="Titre de l’annonce"
            maxLength={150}
          />
          <FloatingTextarea name="body" label="Contenu de l’annonce" rows={7} />
          <button className="primary-button">Publier l’annonce</button>
        </PreviewForm>
        <section>
          <h2 className="mb-4 text-lg font-semibold">Dernières annonces</h2>
          <div className="space-y-4">
            {demoNews.map((news) => (
              <article key={news.id} className="surface p-5">
                <p className="text-xs text-gray-500">{news.date}</p>
                <h3 className="mt-2 font-semibold">{news.title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {news.body}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
