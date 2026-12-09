"use client";

import { toast } from "react-toastify";
import { useEventSource } from "@/lib/use-event-source";

const LOT_EVENT = {
  starting: "commence",
  closing: "se termine bientôt",
  closed: "est terminée",
};

export function Notifications() {
  useEventSource("/sse/me", {
    outbid: ({ title, amount }) =>
      toast.warning(`Vous avez été surenchéri sur « ${title} » : ${amount} €.`),
    won: ({ title, price }) =>
      toast.success(`Vous avez remporté « ${title} » pour ${price} € !`),
    "lot-event": ({ title, kind }) =>
      toast.info(`La vente de « ${title} » ${LOT_EVENT[kind]}.`),
  });
  return null;
}
