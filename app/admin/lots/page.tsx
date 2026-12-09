import Image from "next/image";
import Link from "next/link";
import { Plus, Pencil, Play } from "lucide-react";
import { PreviewForm } from "@/components/preview-form";
import { demoLots } from "@/lib/demo";

export default function AdminLotsPage() {
  return (
    <main>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Gestion des lots</h1>
          <p className="mt-2 text-[#0A0A0A]">
            Préparez les objets de vos prochaines ventes.
          </p>
        </div>
        <Link href="/admin/lots/new" className="primary-button">
          <Plus size={18} />
          Créer un lot
        </Link>
      </div>
      <div className="mb-6 text-sm">
        Aperçu de gestion · Les lots ci-dessous sont des exemples.
      </div>
      <div className="surface overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Lot</th>
              <th scope="col" className="text-right">
                Prix de départ
              </th>
              <th scope="col" className="text-right">
                Prix actuel
              </th>
              <th scope="col">Statut</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {demoLots.map((lot) => (
              <tr key={lot.id}>
                <td>
                  <div className="flex min-w-56 items-center gap-3">
                    <Image
                      src={lot.image}
                      alt=""
                      width={64}
                      height={48}
                      className="rounded object-cover"
                    />
                    <div>
                      <Link
                        href={`/lots/${lot.id}`}
                        className="font-medium hover:underline"
                      >
                        {lot.title}
                      </Link>
                      <p className="mt-1 text-xs text-[#0A0A0A]">
                        Lot n°{lot.id}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap text-right tabular-nums">
                  {lot.startPrice} €
                </td>
                <td className="whitespace-nowrap text-right font-semibold tabular-nums">
                  {lot.price} €
                </td>
                <td>
                  <span
                    className={
                      lot.status === "En cours"
                        ? "rounded bg-[#D7F321] px-2 py-1 text-xs font-medium"
                        : "text-xs font-medium"
                    }
                  >
                    {lot.status}
                  </span>
                </td>
                <td>
                  {lot.status === "À venir" && (
                    <PreviewForm className="mb-3">
                      <button className="primary-button whitespace-nowrap px-3 py-2">
                        <Play size={14} />
                        Lancer la vente
                      </button>
                    </PreviewForm>
                  )}
                  <Link
                    href={`/admin/lots/${lot.id}/edit`}
                    className="inline-flex items-center gap-2 text-sm font-medium"
                  >
                    <Pencil size={15} />
                    Modifier
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
