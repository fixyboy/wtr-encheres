// LE CONTRAT entre le navigateur et le serveur : tous les événements WebSocket (socket.io) et SSE.
// Le serveur et les pages importent ce fichier : si l'un change un événement, TypeScript prévient l'autre.
// Brouillon tiré de docs/PROJET.md §4, à valider ensemble au kick-off. Toute modification = une PR.

export type Role = "USER" | "ADMIN";
export type LotStatus = "PENDING" | "OPEN" | "CLOSED";

/** Ce qu'on montre d'un utilisateur aux autres (jamais son e-mail ni son mot de passe). */
export type PublicUser = { id: number; name: string; role: Role };

export type LotSummary = {
  id: number;
  title: string;
  status: LotStatus;
  currentPrice: number;
  endsAt: string | null; // date ISO ; le compte à rebours est tenu par le serveur
};

export type BidHistoryEntry = {
  id?: number;
  amount: number;
  bidder: PublicUser;
  createdAt: string | null;
};

export type ChatMessage = {
  id: number;
  lotId: number;
  user: PublicUser;
  text: string;
  image: string | null; // bonus : image envoyée par WebSocket
  createdAt: string;
};

/** Réponse d'un accusé de réception : succès (avec des données) ou refus motivé. */
export type Ack<T = Record<never, never>> = ({ ok: true } & T) | { ok: false; reason: string };

export type BidRefusal = "TROP_BAS" | "LOT_CLOS" | "EXCLU" | "NON_CONNECTE";

// ---------- WebSocket : client → serveur ----------
export interface ClientToServerEvents {
  /** Démo du socle : le serveur répond avec son heure. */
  "system:ping": (ack: (res: { serverTime: string }) => void) => void;

  // Aimé · US02-US05 — salons, présence, chat
  "room:join": (
    p: { lotId: number },
    ack: (res: Ack<{ lot: LotSummary; members: PublicUser[]; messages: ChatMessage[] }>) => void,
  ) => void;
  "room:leave": (p: { lotId: number }) => void;
  "chat:send": (p: { lotId: number; text: string }, ack: (res: Ack) => void) => void;
  "chat:typing": (p: { lotId: number; typing: boolean }) => void; // bonus

  // Joel · US09-US11 — offres
  "bid:place": (
    p: { lotId: number; amount: number },
    ack: (res: { ok: true } | { ok: false; reason: BidRefusal }) => void,
  ) => void;

  // Fouad · US15 — modération (admin)
  "mod:kick": (p: { lotId: number; userId: number }, ack: (res: Ack) => void) => void;

  // Bonus — messages privés
  "dm:send": (p: { toUserId: number; text: string }, ack: (res: Ack) => void) => void;
}

// ---------- WebSocket : serveur → client ----------
export interface ServerToClientEvents {
  // Aimé · US02-US05
  "room:members": (p: { lotId: number; members: PublicUser[] }) => void;
  "chat:message": (p: { lotId: number; message: ChatMessage }) => void;
  "chat:typing": (p: { lotId: number; user: PublicUser; typing: boolean }) => void; // bonus

  // Joel · US09-US11
  "lot:started": (lot: LotSummary) => void;
  "bid:new": (p: { lotId: number; amount: number; bidder: PublicUser; endsAt: string }) => void;
  "lot:closed": (p: { lotId: number; winner: PublicUser | null; finalPrice: number }) => void;

  // Fouad · US15 — l'exclu est prévenu sur tous ses onglets
  "room:kicked": (p: { lotId: number }) => void;

  // Bonus
  "dm:message": (p: { from: PublicUser; text: string }) => void;
}

/** Ce que le serveur garde sur chaque connexion socket.io (rempli par le middleware de connexion, Aimé · US02). */
export interface SocketData {
  user?: PublicUser;
}

/** Les salles socket.io : une par lot, et une par utilisateur (tous ses onglets). */
export const rooms = {
  lot: (lotId: number) => `lot:${lotId}`,
  user: (userId: number) => `user:${userId}`,
};

// ---------- SSE : serveur → client (nom de l'événement → données) ----------
export interface SseEvents {
  // /sse/system — démo du socle
  hello: { serverTime: string };
  tick: { serverTime: string };

  // /sse/news — fil d'actualités (Aimé · US06)
  news: { id: number; title: string; body: string; createdAt: string };

  // /sse/me — notifications de l'utilisateur connecté (Fouad · US16)
  outbid: { lotId: number; title: string; amount: number };
  won: { lotId: number; title: string; price: number };
  "lot-event": { lotId: number; title: string; kind: "starting" | "closing" | "closed" };

  // /sse/admin — tableau de bord (Fouad · US14). bidders = les enchérisseurs dans la salle (leur nombre = bidders.length),
  // avec leur nom pour pouvoir les exclure depuis le tableau de bord (US15).
  stats: { connectedUsers: number; lots: (LotSummary & { bidders: PublicUser[] })[] };
}
