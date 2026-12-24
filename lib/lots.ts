import type { LotSummary } from "@/shared/events";

export type LotDetails = LotSummary & {
  description: string;
  image: string | null;
  startPrice: number;
  durationSec: number;
};

export const lotStatusLabel: Record<LotSummary["status"], string> = {
  OPEN: "En cours",
  PENDING: "À venir",
  CLOSED: "Terminée",
};
