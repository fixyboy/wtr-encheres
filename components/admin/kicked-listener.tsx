"use client";

// Fouad · US15 — Côté enchérisseur : quand le commissaire-priseur l'exclut d'une salle (événement room:kicked),
// il voit un message et il est renvoyé à l'accueil. Monté dans app/layout.tsx, donc présent sur toutes les pages.
// Il écoute seulement : c'est la page du salon qui ouvre la connexion socket.io.
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getSocket } from "@/lib/socket";

export function KickedListener() {
  const router = useRouter();

  useEffect(() => {
    const socket = getSocket();
    const onKicked = () => {
      alert("Le commissaire-priseur vous a exclu de cette salle.");
      router.push("/");
    };
    socket.on("room:kicked", onKicked);
    return () => {
      socket.off("room:kicked", onKicked);
    };
  }, [router]);

  return null;
}
