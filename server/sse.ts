import { Router } from "express";
import { Channel, send } from "./lib/sse-hub";
import { newsSse } from "./news";
import { adminSse } from "./admin";
import { notificationsSse } from "./notifications";
import { loadUser } from "./auth";

export const sseRouter = Router();
sseRouter.use(loadUser);

const system = new Channel();
sseRouter.get("/system", (_req, res) => {
  system.subscribe(res);
  send(res, "hello", { serverTime: new Date().toISOString() });
});
setInterval(() => system.broadcast("tick", { serverTime: new Date().toISOString() }), 10_000);

sseRouter.use("/news", newsSse);         
sseRouter.use("/admin", adminSse); //        Fouad · US14 tableau de bord
sseRouter.use("/me", notificationsSse); //   Fouad · US16 notifications
