"use client";

// Démo du socle : vérifie en direct les trois canaux du projet.
//   1. HTTP   : GET /api/health (serveur + base de données)
//   2. WebSocket : socket.io, aller-retour « system:ping » avec accusé de réception
//   3. SSE    : flux /sse/system (« hello » à l'ouverture, « tick » toutes les 10 s)
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSocket } from "@/lib/socket";
import { useEventSource } from "@/lib/use-event-source";

type Check = { state: "pending" | "ok" | "error"; detail: string };

const BADGE = {
  pending: { label: "En attente…", variant: "secondary" },
  ok: { label: "OK", variant: "default" },
  error: { label: "Erreur", variant: "destructive" },
} as const;

const time = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR");

function StatusCard({ title, description, check }: { title: string; description: string; check: Check }) {
  const badge = BADGE[check.state];
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <Badge variant={badge.variant}>{badge.label}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">{check.detail}</CardContent>
    </Card>
  );
}

export function ConnectionStatus() {
  const [api, setApi] = useState<Check>({ state: "pending", detail: "GET /api/health" });
  const [ws, setWs] = useState<Check>({ state: "pending", detail: "Connexion à socket.io…" });
  const [sse, setSse] = useState<Check>({ state: "pending", detail: "Ouverture du flux /sse/system…" });

  // 1. HTTP
  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((body: { ok: boolean }) =>
        setApi(body.ok ? { state: "ok", detail: "Serveur et base de données joignables." } : { state: "error", detail: "Base de données injoignable." }),
      )
      .catch(() => setApi({ state: "error", detail: "Serveur injoignable." }));
  }, []);

  // 2. WebSocket
  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => {
      const start = performance.now();
      socket.emit("system:ping", ({ serverTime }) =>
        setWs({ state: "ok", detail: `Aller-retour en ${Math.round(performance.now() - start)} ms (heure du serveur : ${time(serverTime)}).` }),
      );
    };
    const onError = () => setWs({ state: "error", detail: "Connexion impossible." });
    socket.on("connect", onConnect);
    socket.on("connect_error", onError);
    socket.connect();
    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onError);
      socket.disconnect();
    };
  }, []);

  // 3. SSE
  useEventSource(
    "/sse/system",
    {
      hello: ({ serverTime }) => setSse({ state: "ok", detail: `Flux ouvert (heure du serveur : ${time(serverTime)}).` }),
      tick: ({ serverTime }) => setSse({ state: "ok", detail: `Dernier « tick » reçu à ${time(serverTime)}.` }),
    },
    () => setSse({ state: "error", detail: "Coupure : le navigateur se reconnecte tout seul…" }),
  );

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatusCard title="HTTP" description="API + base de données" check={api} />
      <StatusCard title="WebSocket" description="socket.io" check={ws} />
      <StatusCard title="SSE" description="Server-Sent Events" check={sse} />
    </div>
  );
}
