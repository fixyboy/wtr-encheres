"use client";

// Fouad · US15 — Le bouton « Exclure » du commissaire-priseur (WebSocket, événement mod:kick).
// Utilisé dans le tableau de bord ; Aimé peut aussi le mettre dans la supervision d'un salon (US05).
import { Button } from "@/components/ui/button";
import { getSocket } from "@/lib/socket";
import type { PublicUser } from "@/shared/events";

export function KickButton({ lotId, user }: { lotId: number; user: PublicUser }) {
  function kick() {
    if (!confirm(`Exclure ${user.name} de cette salle ?`)) return;
    // L'accusé de réception dit si le serveur a accepté.
    getSocket().emit("mod:kick", { lotId, userId: user.id }, (res) => {
      if (!res.ok) alert(res.reason);
    });
  }

  return (
    <Button size="sm" variant="destructive" onClick={kick}>
      Exclure
    </Button>
  );
}
