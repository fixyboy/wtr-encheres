export type Role = "USER" | "ADMIN";
export type LotStatus = "PENDING" | "OPEN" | "CLOSED";

export type PublicUser = { id: number; name: string; role: Role };

export type LotSummary = {
  id: number;
  title: string;
  status: LotStatus;
  currentPrice: number;
  endsAt: string | null; 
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
  image: string | null; 
  createdAt: string;
};


export type Ack<T = Record<never, never>> = ({ ok: true } & T) | { ok: false; reason: string };

export type BidRefusal = "TROP_BAS" | "LOT_CLOS" | "EXCLU" | "NON_CONNECTE";

export interface ClientToServerEvents {
  "system:ping": (ack: (res: { serverTime: string }) => void) => void;

  "room:join": (
    p: { lotId: number },
    ack: (res: Ack<{ lot: LotSummary; members: PublicUser[]; messages: ChatMessage[] }>) => void,
  ) => void;
  "room:leave": (p: { lotId: number }) => void;
  "chat:send": (p: { lotId: number; text: string }, ack: (res: Ack) => void) => void;
  "chat:typing": (p: { lotId: number; typing: boolean }) => void; // bonus

  "bid:place": (
    p: { lotId: number; amount: number },
    ack: (res: { ok: true } | { ok: false; reason: BidRefusal }) => void,
  ) => void;

  "mod:kick": (p: { lotId: number; userId: number }, ack: (res: Ack) => void) => void;

  "dm:send": (p: { toUserId: number; text: string }, ack: (res: Ack) => void) => void;
}

export interface ServerToClientEvents {
  "room:members": (p: { lotId: number; members: PublicUser[] }) => void;
  "chat:message": (p: { lotId: number; message: ChatMessage }) => void;
  "chat:typing": (p: { lotId: number; user: PublicUser; typing: boolean }) => void; // bonus

  "lot:started": (lot: LotSummary) => void;
  "bid:new": (p: { lotId: number; amount: number; bidder: PublicUser; endsAt: string }) => void;
  "lot:closed": (p: { lotId: number; winner: PublicUser | null; finalPrice: number }) => void;
  "room:kicked": (p: { lotId: number }) => void;

  "dm:message": (p: { from: PublicUser; text: string }) => void;
}

export interface SocketData {
  user?: PublicUser;
}

export const rooms = {
  lot: (lotId: number) => `lot:${lotId}`,
  user: (userId: number) => `user:${userId}`,
};

export interface SseEvents {
  hello: { serverTime: string };
  tick: { serverTime: string };

  news: { id: number; title: string; body: string; createdAt: string };

  outbid: { lotId: number; title: string; amount: number };
  won: { lotId: number; title: string; price: number };
  "lot-event": { lotId: number; title: string; kind: "starting" | "closing" | "closed" };

  stats: { connectedUsers: number; lots: (LotSummary & { bidders: PublicUser[] })[] };
}
