"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import { FloatingField, FloatingTextarea } from "@/components/auth/floating-field";
import type { LotDetails } from "@/lib/lots";

export function LotForm({ lotId }: { lotId?: number }) {
  const router = useRouter();
  const [lot, setLot] = useState<LotDetails | null>(null);
  const [loading, setLoading] = useState(lotId !== undefined);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (lotId === undefined) return;

    let active = true;
    fetch(`/api/lots/${lotId}`)
      .then(async (response) => {
        if (!response.ok) {
          const result: { error?: string } = await response.json();
          throw new Error(result.error ?? "Impossible de charger le lot.");
        }
        const result: LotDetails = await response.json();
        if (active) setLot(result);
      })
      .catch((error: unknown) => {
        console.error("Chargement du lot à modifier :", error);
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Impossible de charger le lot.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [lotId]);

  async function saveLot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || lot?.status === "OPEN") return;

    setSaveError("");
    setSaving(true);
    try {
      const fields = new FormData(event.currentTarget);
      const payload = new FormData();
      for (const name of ["title", "description", "startPrice", "durationSec"]) {
        const value = fields.get(name);
        if (typeof value !== "string") {
          throw new Error("Vérifiez les champs du formulaire.");
        }
        payload.append(name, value);
      }

      const image = fields.get("image");
      if (image instanceof File && image.size > 0) {
        payload.append("image", image);
      }

      const response = await fetch(lot ? `/api/lots/${lot.id}` : "/api/lots", {
        method: lot ? "PATCH" : "POST",
        body: payload,
      });
      const result: { error?: string } = await response.json();
      if (!response.ok) {
        throw new Error(result.error ?? "Impossible d'enregistrer le lot.");
      }

      toast.success(lot ? "Lot modifié." : "Lot créé.");
      router.push("/admin/lots");
    } catch (error: unknown) {
      console.error("Enregistrement du lot :", error);
      const message =
        error instanceof Error ? error.message : "Impossible d'enregistrer le lot.";
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p role="status" className="surface p-10 text-center text-gray-500">Chargement du lot…</p>;
  }

  if (loadError || (lotId !== undefined && !lot)) {
    return (
      <div>
        <Link href="/admin/lots" className="mb-6 inline-block text-sm text-[#0A0A0A]">
          ← Retour aux lots
        </Link>
        <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-700">
          {loadError || "Lot introuvable."}
        </p>
      </div>
    );
  }

  const readOnly = lot?.status === "OPEN";

  return (
    <>
      <Link
        href="/admin/lots"
        className="mb-6 inline-block text-sm text-[#0A0A0A]"
      >
        ← Retour aux lots
      </Link>
      <h1 className="page-title">{lot ? "Modifier le lot" : "Créer un lot"}</h1>
      <p className="mb-7 mt-3 text-sm text-[#0A0A0A]">
        {readOnly
          ? "Les lots dont les enchères sont en cours ne peuvent pas être modifiés."
          : lot?.status === "CLOSED"
            ? "Les enchères sont terminées. Le prix final sera conservé."
            : lot?.image
              ? "L'image actuelle sera conservée si vous n'en choisissez pas une nouvelle."
              : "Renseignez les caractéristiques du lot."}
      </p>
      {saveError && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {saveError}
        </p>
      )}
      <form
        onSubmit={saveLot}
        className="surface max-w-3xl space-y-5 p-6"
        aria-busy={saving}
      >
        <FloatingField
          name="title"
          label="Nom du lot"
          defaultValue={lot?.title ?? ""}
          maxLength={150}
          disabled={saving || readOnly}
        />
        <FloatingTextarea
          name="description"
          label="Description"
          rows={5}
          defaultValue={lot?.description ?? ""}
          maxLength={5000}
          disabled={saving || readOnly}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <FloatingField
            name="startPrice"
            label="Prix de départ (€)"
            type="number"
            min="1"
            step="1"
            defaultValue={lot?.startPrice ?? 50}
            disabled={saving || readOnly}
          />
          <FloatingField
            name="durationSec"
            label="Durée de la vente (secondes)"
            type="number"
            min="30"
            step="1"
            defaultValue={lot?.durationSec ?? 180}
            disabled={saving || readOnly}
          />
        </div>
        <div>
          <div className="floating-field floating-file">
            <input
              id="image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="field h-11 bg-[#FAFAFA] px-3 focus:bg-[#EDF0E2]"
              disabled={saving || readOnly}
            />
            <label htmlFor="image">Image du lot</label>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            JPG, PNG, WebP ou GIF, 5 Mo maximum.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-5 pt-4">
          <Link
            href="/admin/lots"
            className="text-sm font-medium underline underline-offset-4"
          >
            Annuler
          </Link>
          <button
            type="submit"
            className="primary-button disabled:cursor-not-allowed disabled:opacity-50"
            disabled={saving || readOnly}
          >
            {saving
              ? "Enregistrement…"
              : lot
                ? "Enregistrer les modifications"
                : "Créer le lot"}
          </button>
        </div>
      </form>
    </>
  );
}
