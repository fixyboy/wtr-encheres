// Socle — Tous les flux SSE, montés sur /sse. Chaque module déclare ses propres routes dans son dossier.
import { Router } from "express";
import { Channel, send } from "./lib/sse-hub";
import { newsSse } from "./news";
import { adminSse } from "./admin";
import { notificationsSse } from "./notifications";

export const sseRouter = Router();

// Démo du socle : prouve que SSE marche de bout en bout. « hello » à l'ouverture, puis « tick » toutes les 10 s.
const system = new Channel();
sseRouter.get("/system", (_req, res) => {
  system.subscribe(res);
  send(res, "hello", { serverTime: new Date().toISOString() });
});
setInterval(() => system.broadcast("tick", { serverTime: new Date().toISOString() }), 10_000);

sseRouter.use("/news", newsSse); //          Aimé  · US06 fil d'actualités
sseRouter.use("/admin", adminSse); //        Fouad · US14 tableau de bord
sseRouter.use("/me", notificationsSse); //   Fouad · US16 notifications
