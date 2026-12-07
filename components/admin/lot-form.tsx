import Link from "next/link";
import {
  FloatingField,
  FloatingTextarea,
} from "@/components/auth/floating-field";
import type { demoLots } from "@/lib/demo";
import { PreviewForm } from "@/components/preview-form";

export function LotForm({ lot }: { lot?: (typeof demoLots)[number] }) {
  return (
    <>
      <Link
        href="/admin/lots"
        className="mb-6 inline-block text-sm text-gray-500"
      >
        ← Retour aux lots
      </Link>
      <h1 className="page-title">{lot ? "Modifier le lot" : "Créer un lot"}</h1>
      <div className="preview-note mt-5">
        Formulaire de présentation · Aucun changement ne sera enregistré.
      </div>
      <PreviewForm className="surface max-w-3xl space-y-5 p-6 sm:p-8">
        <FloatingField
          name="title"
          label="Nom du lot"
          defaultValue={lot?.title}
        />
        <FloatingTextarea
          name="description"
          label="Description"
          rows={5}
          defaultValue={lot?.description}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <FloatingField
            name="price"
            label="Prix de départ (€)"
            type="number"
            min="1"
            defaultValue={lot?.startPrice}
          />
          <FloatingField
            name="duration"
            label="Durée de la vente (secondes)"
            type="number"
            min="30"
            defaultValue={lot ? parseInt(lot.duration) * 60 : 180}
          />
        </div>
        <div className="floating-field floating-file">
          <input
            id="image"
            name="image"
            type="file"
            accept="image/*"
            className="field h-11 bg-[#FAFAFA] px-3 focus:bg-[#EDF0E2]"
          />
          <label htmlFor="image">Image du lot</label>
        </div>
        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
          <Link href="/admin/lots" className="secondary-button">
            Annuler
          </Link>
          <button className="primary-button">
            {lot ? "Enregistrer les modifications" : "Créer le lot"}
          </button>
        </div>
      </PreviewForm>
    </>
  );
}
