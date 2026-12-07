import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, Users } from "lucide-react";
import { demoLots } from "@/lib/demo";
import { AuctionPreview } from "@/components/auction-preview";
import { RoomPreview } from "@/components/room-preview";

export default async function LotPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lot = demoLots.find((item) => item.id === Number(id));
  if (!lot) notFound();
  return (
    <main className="page-container">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600"
      >
        <ArrowLeft size={16} />
        Retour aux lots
      </Link>
      <div className="preview-note">
        Aperçu de la vente · Prix, participants et messages d’exemple. Aucune
        offre réelle ne sera envoyée.
      </div>
      <div className="grid gap-7 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="surface relative aspect-[4/3] overflow-hidden">
            <Image
              src={lot.image}
              alt={lot.title}
              fill
              priority
              className="object-cover"
            />
          </div>
          <section className="surface mt-5 p-6">
            <h2 className="text-lg font-semibold">À propos de ce lot</h2>
            <p className="mt-3 leading-7 text-gray-600">{lot.description}</p>
          </section>
        </div>
        <section className="surface self-start p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Lot n°{String(lot.id).padStart(3, "0")}
            </span>
            <span className="rounded bg-[#D7F321] px-3 py-1 text-xs font-semibold">
              {lot.status}
            </span>
          </div>
          <p className="mb-2 text-sm text-gray-500">{lot.category}</p>
          <h1 className="text-3xl font-semibold tracking-tight">{lot.title}</h1>
          <div className="my-6 border-y border-gray-200 py-5">
            <p className="text-sm text-gray-500">
              {lot.status === "Terminée" ? "Prix final" : "Prix affiché"}
            </p>
            <p className="mt-2 text-4xl font-semibold">{lot.price} €</p>
            <p className="mt-2 text-sm text-gray-500">
              Prix de départ : {lot.startPrice} €
            </p>
          </div>
          <div className="mb-6 flex flex-wrap gap-5 text-sm text-gray-600">
            <span className="flex items-center gap-2">
              <Clock3 size={17} />
              Durée : {lot.duration}
            </span>
            <span className="flex items-center gap-2">
              <Users size={17} />
              {lot.participants} participants
            </span>
          </div>
          <AuctionPreview price={lot.price} status={lot.status} />
          <a href="#salon" className="secondary-button mt-5 w-full">
            Voir le salon
          </a>
        </section>
      </div>
      <RoomPreview empty={lot.status !== "En cours"} />
    </main>
  );
}
