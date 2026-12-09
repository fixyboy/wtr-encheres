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
        className="mb-6 inline-block text-sm text-[#0A0A0A]"
      >
        ← Retour aux lots
      </Link>
      <h1 className="page-title">{lot ? "Modifier le lot" : "Créer un lot"}</h1>
      <div className="mb-7 mt-3 text-sm">
        Formulaire de présentation · Aucun changement ne sera enregistré.
      </div>
      <PreviewForm className="surface max-w-3xl space-y-5 p-6">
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
        <div className="flex flex-wrap items-center justify-end gap-5 pt-4">
          <Link
            href="/admin/lots"
            className="text-sm font-medium underline underline-offset-4"
          >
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
