import type { Response } from "express";
import type { SseEvents } from "../../shared/events";

const HEARTBEAT_MS = 25_000;
let lastId = 0;

export function openStream(res: Response, onClose?: () => void) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();
  res.write("retry: 3000\n\n");

  const heartbeat = setInterval(() => res.write(": ping\n\n"), HEARTBEAT_MS);
  res.on("close", () => {
    clearInterval(heartbeat);
    onClose?.();
  });
}

export function send<E extends keyof SseEvents>(res: Response, event: E, data: SseEvents[E]) {
  res.write(`id: ${++lastId}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export class Channel {
  private clients = new Set<Response>();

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
