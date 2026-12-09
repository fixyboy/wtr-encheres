"use client";

import type { ReactNode } from "react";
import { toast } from "react-toastify";

// Les formulaires de maquette ne modifient pas les données du serveur.
export function PreviewForm({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        toast.info(
          "Aperçu uniquement : cette action sera disponible après le branchement au serveur.",
        );
      }}
    >
      {children}
    </form>
  );
}
