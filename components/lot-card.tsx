import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { lotStatusLabel, type LotDetails } from "@/lib/lots";

export function LotCard({ lot }: { lot: LotDetails }) {
  const status = lotStatusLabel[lot.status];

  return (
    <Link href={`/lots/${lot.id}`} className="surface group block min-w-0 overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#ECEDE8]">
        <Image
          src={lot.image ?? "/lots/montre.svg"}
          alt={lot.title}
          fill
          unoptimized
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-4 top-4 rounded px-3 py-1 text-xs font-semibold ${lot.status === "OPEN" ? "bg-[#D7F321]" : "bg-white"}`}
        >
          {status}
        </span>
      </div>
      <div className="p-5">
        <p className="mb-2 text-xs text-[#0A0A0A]">
          Lot n°{String(lot.id).padStart(3, "0")}
        </p>
        <h3 className="text-lg font-semibold">{lot.title}</h3>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-xs text-[#0A0A0A]">
              {lot.status === "CLOSED"
                ? "Prix final"
                : lot.status === "PENDING"
                  ? "Prix de départ"
                  : "Offre actuelle"}
            </p>
            <p className="mt-1 text-2xl font-semibold">
              {lot.currentPrice} <span className="text-base">€</span>
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center">
            <ArrowUpRight size={19} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
