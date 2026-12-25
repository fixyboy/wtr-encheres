import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LotCatalog } from "@/components/lot-catalog";

export default function LotsPage() {
  return (
    <main className="page-container">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#0A0A0A] hover:text-black"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Retour à l’accueil
      </Link>
      <div className="mb-6">
        <h1 className="page-title">Tous les lots</h1>
        <p className="mt-2 text-[#0A0A0A]">
          Recherchez un lot et consultez son prix et son statut.
        </p>
      </div>
      <LotCatalog />
    </main>
  );
}
