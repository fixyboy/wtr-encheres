import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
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
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#0A0A0A] hover:text-black"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Retour aux lots
      </Link>

      <div className="grid items-start gap-7 lg:grid-cols-2">
        <article className="surface min-w-0 overflow-hidden">
          <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
            <Image
              src={lot.image}
              alt={lot.title}
              fill
              priority
              sizes="(min-width: 1152px) 540px, (min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0A0A0A]">
              <span>
                {lot.category} · Lot n°{String(lot.id).padStart(3, "0")}
              </span>
              <span
                className={
                  lot.status === "En cours"
                    ? "rounded bg-[#D7F321] px-2 py-1 font-medium text-black"
                    : "font-medium text-[#0A0A0A]"
                }
              >
                {lot.status}
              </span>
            </div>
            <h1 className="text-2xl font-semibold leading-tight tracking-tight">
              {lot.title}
            </h1>

            <div className="my-5 flex flex-wrap items-end gap-x-5 gap-y-2">
              <div>
                <p className="mb-1 text-xs text-[#0A0A0A]">
                  {lot.status === "Terminée" ? "Prix final" : "Prix affiché"}
                </p>
                <p className="text-3xl font-semibold tabular-nums">
                  {lot.price} €
                </p>
              </div>
              <p className="pb-1 text-sm text-[#0A0A0A]">
                Prix de départ : {lot.startPrice} €
              </p>
            </div>

            <div className="  pt-5">
              <h2 className="text-base font-semibold">Description</h2>
              <p className="mt-2 text-sm leading-7 text-[#0A0A0A]">
                {lot.description}
              </p>
              <p className="mt-4 text-sm text-[#0A0A0A]">
                Durée de la vente : {lot.duration}
              </p>
            </div>

            <section
              aria-labelledby="bid-title"
              className="mt-6   pt-5"
            >
              <h2 id="bid-title" className="mb-4 text-base font-semibold">
                Participer à la vente
              </h2>
              <AuctionPreview price={lot.price} status={lot.status} />
              <a
                href="#salon"
                className="mt-5 inline-block text-sm font-medium underline underline-offset-4"
              >
                Voir le salon
              </a>
            </section>
          </div>
        </article>

        <div className="min-w-0 lg:sticky lg:top-24">
          <RoomPreview lotId={lot.id} />
        </div>
      </div>
    </main>
  );
}
