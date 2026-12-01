// Socle — Les outils SSE communs : ouvrir un flux, envoyer un événement, diffuser à un groupe d'abonnés.
// C'est le code de la séance 4, rangé pour être réutilisé par le fil d'actus (US06), le tableau de bord
// (US14) et les notifications (US16).
import type { Response } from "express";
import type { SseEvents } from "../../shared/events";

const HEARTBEAT_MS = 25_000;
let lastId = 0;

/** Ouvre un flux SSE sur cette réponse et le garde ouvert jusqu'à ce que le client parte. */
export function openStream(res: Response, onClose?: () => void) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no", // empêche un proxy (nginx, au déploiement) de retenir les événements
  });
  res.flushHeaders();
  res.write("retry: 3000\n\n"); // en cas de coupure, le navigateur se reconnecte après 3 s

  // Un commentaire régulier garde la connexion vivante à travers les proxys.
  const heartbeat = setInterval(() => res.write(": ping\n\n"), HEARTBEAT_MS);
  res.on("close", () => {
    clearInterval(heartbeat);
    onClose?.();
  });
}

/** Envoie un événement typé (voir SseEvents dans shared/events.ts) sur un flux ouvert. */
export function send<E extends keyof SseEvents>(res: Response, event: E, data: SseEvents[E]) {
  res.write(`id: ${++lastId}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

/** Un groupe d'abonnés à qui on diffuse les mêmes événements (ex. tous les lecteurs du fil d'actus). */
export class Channel {
  private clients = new Set<Response>();

  /** Ouvre le flux et ajoute le client au groupe ; il en sort tout seul quand il part. */
  subscribe(res: Response) {
    openStream(res, () => this.clients.delete(res));
    this.clients.add(res);
  }

  broadcast<E extends keyof SseEvents>(event: E, data: SseEvents[E]) {
    for (const res of this.clients) send(res, event, data);
  }

  get size() {
    return this.clients.size;
  }
}
