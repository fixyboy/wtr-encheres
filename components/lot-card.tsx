import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { demoLots } from "@/lib/demo";

export function LotCard({ lot }: { lot: (typeof demoLots)[number] }) {
  return (
    <Link
      href={`/lots/${lot.id}`}
      className="surface group overflow-hidden transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#ECEDE8]">
        <Image
          src={lot.image}
          alt={lot.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-4 top-4 rounded px-3 py-1 text-xs font-semibold ${lot.status === "En cours" ? "bg-[#D7F321]" : "bg-white"}`}
        >
          {lot.status}
        </span>
      </div>
      <div className="p-5">
        <p className="mb-2 text-xs text-gray-500">
          Lot n°{String(lot.id).padStart(3, "0")} · {lot.category}
        </p>
        <h3 className="text-lg font-semibold">{lot.title}</h3>
        <div className="mt-5 flex items-end justify-between border-t border-gray-100 pt-4">
          <div>
            <p className="text-xs text-gray-500">
              {lot.status === "Terminée"
                ? "Prix final"
                : lot.status === "À venir"
                  ? "Prix de départ"
                  : "Offre actuelle"}
            </p>
            <p className="mt-1 text-2xl font-semibold">
              {lot.price} <span className="text-base">€</span>
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded bg-[#F3F4F6]">
            <ArrowUpRight size={19} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
