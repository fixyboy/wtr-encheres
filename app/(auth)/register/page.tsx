"use client";

import Link from "next/link";
import { FloatingField } from "@/components/auth/floating-field";
import { PasswordField } from "@/components/auth/password-field";
import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "react-toastify";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const form = new FormData(event.currentTarget);

    if (form.get("password") !== form.get("confirmPassword")) {
      toast.error("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error ?? "Inscription impossible.");
        return;
      }

      window.location.assign(new URL("/", window.location.origin).href);
    } catch {
      toast.error("Impossible de contacter le serveur. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="mb-7 text-center text-[32px] font-semibold leading-tight tracking-tight sm:text-[34px]">
        Inscription
      </h1>

      <form
        onSubmit={register}
        onInvalidCapture={(event) => {
          event.preventDefault();
          const field = event.target as HTMLInputElement;
          if (!toast.isActive("form-error")) {
            field.focus();
            toast.error(field.validationMessage, { toastId: "form-error" });
          }
        }}
        className="mx-auto w-full max-w-[360px] space-y-4"
      >
        <FloatingField
          name="name"
          label="Nom"
          autoComplete="name"
          minLength={2}
          maxLength={50}
        />

        <FloatingField
          name="email"
          label="Adresse e-mail"
          type="email"
          autoComplete="email"
          maxLength={254}
        />

        <PasswordField
          name="password"
          label="Mot de passe"
          placeholder="Au moins 8 caractères"
          autoComplete="new-password"
          minLength={8}
        />

        <PasswordField
          name="confirmPassword"
          label="Confirmer le mot de passe"
          placeholder="Confirmez votre mot de passe"
          autoComplete="new-password"
          minLength={8}
        />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          aria-label={loading ? "Inscription en cours" : "Créer mon compte"}
          className="flex h-[50px] w-full items-center justify-center rounded-md bg-[#D7F321] text-base font-semibold text-black transition hover:bg-[#C8E51B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            "Créer mon compte"
          )}
        </button>
      </form>

      <p className="mt-6 border-t border-gray-100 pt-5 text-center text-sm leading-6 text-[#6B7280]">
        Déjà un compte ?{" "}
        <Link
          href="/login"
          scroll={false}
          className="font-semibold text-black underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Connexion
        </Link>
      </p>
    </>
  );
}
