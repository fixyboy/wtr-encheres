"use client";
import { useState } from "react";
import Link from "next/link";
import { Users, ExternalLink } from "lucide-react";
import { demoLots } from "@/lib/demo";
import { PreviewForm } from "@/components/preview-form";

export default function AdminRoomsPage() {
  const [lotId, setLotId] = useState(1);
  const lot = demoLots.find((item) => item.id === lotId)!;
  const members = lot.status === "En cours" ? ["Alice", "Bob", "Chloé"] : [];
  return (
    <main>
      <h1 className="page-title">Supervision des salons</h1>
      <p className="mb-6 mt-2 text-gray-500">
        Consultez les participants et modérez les échanges.
      </p>
      <div className="preview-note">
        Aperçu · Participants d’exemple, sans connexion temps réel ni exclusion
        effective.
      </div>
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="surface h-fit p-4">
          <h2 className="mb-4 px-2 font-semibold">Salons des lots</h2>
          <div className="space-y-2">
            {demoLots.map((item) => (
              <button
                key={item.id}
                onClick={() => setLotId(item.id)}
                aria-pressed={item.id === lotId}
                className={`w-full rounded-md p-3 text-left ${item.id === lotId ? "bg-[#D7F321]/30" : "hover:bg-gray-100"}`}
              >
                <span className="block text-sm font-medium">{item.title}</span>
                <span className="mt-1 block text-xs text-gray-500">
                  {item.status}
                </span>
              </button>
            ))}
          </div>
        </aside>
        <section className="surface p-6">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">{lot.title}</h2>
              <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                <Users size={16} />
                {members.length} participants dans cet aperçu
              </p>
            </div>
            <Link href={`/lots/${lot.id}#salon`} className="secondary-button">
              Voir le salon <ExternalLink size={15} />
            </Link>
          </div>
          {members.length ? (
            <div className="divide-y divide-gray-100">
              {members.map((name) => (
                <div
                  key={name}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 font-medium">
                      {name[0]}
                    </span>
                    <span className="font-medium">{name}</span>
                  </div>
                  <PreviewForm>
                    <button className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                      Exclure
                    </button>
                  </PreviewForm>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-12 text-center text-gray-500">
              Aucun participant dans ce salon.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
