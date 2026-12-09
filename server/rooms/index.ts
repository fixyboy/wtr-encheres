import { rooms, type PublicUser } from "../../shared/events";
import { prisma } from "../db";
import type { AppSocket, IO } from "../socket";


function getMembers(io: IO, lotId: number) {
  const socketIds = io.sockets.adapter.rooms.get(rooms.lot(lotId));
  const members = new Map<number, PublicUser>();

  for (const socketId of socketIds ?? []) {
    const user = io.sockets.sockets.get(socketId)?.data.user;

    if (user?.role === "USER") {
      members.set(user.id, user);
    }
  }

  return [...members.values()];
}

export function registerPresence(io: IO) {
  function updateMembers(room: string) {
    if (!room.startsWith("lot:")) return;

    const lotId = Number(room.slice(4));

    io.to(room).emit("room:members", {
      lotId,
      members: getMembers(io, lotId),
    });
  }

  io.sockets.adapter.on("join-room", updateMembers);
  io.sockets.adapter.on("leave-room", updateMembers);
}

export function registerRoomHandlers(io: IO, socket: AppSocket) {
  socket.on("room:join",async({lotId},ack)=>{
    if(!Number.isSafeInteger(lotId) || lotId<=0){
      return ack({ok:false,reason:"Lot invalide"})
    }

    try {
      const lot = await prisma.lot.findUnique({
        where:{id:lotId}
      });

      if(!lot){
        return ack({ok:false,reason:"Lot Introuvable"})
      }

      await socket.join(rooms.lot(lotId));

      const history = await prisma.message.findMany({
        where: { lotId },
        orderBy: { id: "asc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      });

      ack({
        ok: true,
        lot: {
          id: lot.id,
          title: lot.title,
          status: lot.status,
          currentPrice: lot.currentPrice,
          endsAt: lot.endsAt?.toISOString() ?? null,
        },
        members: getMembers(io, lotId),
        messages: history.map((message) => ({
          id: message.id,
          lotId: message.lotId,
          user: message.user,
          text: message.text,
          image: message.image,
          createdAt: message.createdAt.toISOString(),
        })),
      });
    } catch(error){
      console.error(error);
      await socket.leave(rooms.lot(lotId));

      ack({ok:false,reason:"Impossible de rejoindre le salon"})
    }
  });


  socket.on("room:leave",async({lotId})=>{
    if (!Number.isSafeInteger(lotId) || lotId<=0) return;

    try {
      await socket.leave(rooms.lot(lotId))
    }catch(error){
      console.error(error);                                                                                           
    }
  })

  socket.on("chat:send", async ({ lotId, text }, ack) => {
    const user = socket.data.user;

    if (!user) {
      return ack({ ok: false, reason: "Connectez-vous d'abord." });
    }

    if (
      !Number.isSafeInteger(lotId) ||
      !socket.rooms.has(rooms.lot(lotId))
    ) {
      return ack({ ok: false, reason: "Rejoignez d'abord le salon." });
    }

    if (typeof text !== "string") {
      return ack({ ok: false, reason: "Message invalide." });
    }

    const content = text.trim();

    if (content.length === 0 || content.length > 1000) {
      return ack({
        ok: false,
        reason: "Le message doit contenir entre 1 et 1000 caractères.",
      });
    }

    try {
      const message = await prisma.message.create({
        data: {
          lotId,
          userId: user.id,
          text: content,
        },
      });

      io.to(rooms.lot(lotId)).emit("chat:message", {
        lotId,
        message: {
          id: message.id,
          lotId: message.lotId,
          user,
          text: message.text,
          image: message.image,
          createdAt: message.createdAt.toISOString(),
        },
      });

      ack({ ok: true });
    } catch (error) {
      console.error(error);

      ack({
        ok: false,
        reason: "Impossible d'envoyer le message.",
      });
    }
  });
}
 