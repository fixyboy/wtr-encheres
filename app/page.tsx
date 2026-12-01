import { ConnectionStatus } from "@/components/connection-status";

// Page d'accueil provisoire : elle prouve que le socle tourne. Elle sera remplacée par la liste des lots.
export default function Home() {
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Enchères en direct</h1>
        <p className="text-muted-foreground">
          Le socle du projet tourne. Cette page vérifie en direct les trois canaux : l’API HTTP, socket.io (WebSocket)
          et SSE.
        </p>
      </header>
      <ConnectionStatus />
    </main>
  );
}
