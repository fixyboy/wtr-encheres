import { Router } from "express";
import type { PublicUser, SseEvents } from "../../shared/events";
import { Channel } from "../lib/sse-hub";

export const notificationsSse = Router();

const userChannels = new Map<number, Channel>();

notificationsSse.get("/", (_req, res) => {
  const user: PublicUser | undefined = res.locals.user;
  if (!user) {
    res.status(401).end();
    return;
  }

  let channel = userChannels.get(user.id);
  if (!channel) {
    channel = new Channel();
    userChannels.set(user.id, channel);
  }
  channel.subscribe(res);
});

export function notify<E extends keyof SseEvents>(userId: number, event: E, data: SseEvents[E]) {
  userChannels.get(userId)?.broadcast(event, data);
}
