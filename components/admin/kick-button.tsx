"use client";

import { Button } from "@/components/ui/button";
import { getSocket } from "@/lib/socket";
import type { PublicUser } from "@/shared/events";

export function KickButton({ lotId, user }: { lotId: number; user: PublicUser }) {
  function kick() {
    if (!confirm(`Exclure ${user.name} de cette salle ?`)) return;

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
