// Point d'entrée : UN seul serveur Node pour tout le projet.
//   /api/*        → Express (HTTP classique)
//   /sse/*        → Express (flux SSE)
//   /socket.io/*  → socket.io (WebSocket)
//   tout le reste → Next.js (les pages du dossier app/)
import { createServer } from "node:http";
import express from "express";
import next from "next";
import { env } from "./env";
import { apiRouter } from "./api";
import { sseRouter } from "./sse";
import { createSocketServer } from "./socket";

// 1. Next.js prépare les pages (en dev : compilation à la volée + rechargement auto).
const nextApp = next({ dev: env.dev, hostname: "localhost", port: env.port });
const handleNext = nextApp.getRequestHandler();
await nextApp.prepare();

// 2. Express : l'API et les flux SSE passent avant Next.js.
const app = express();
app.use("/api", express.json(), apiRouter);
app.use("/sse", sseRouter);
// 3. Toutes les autres requêtes sont des pages : Next.js s'en occupe.
app.use((req, res) => handleNext(req, res));

// 4. Un seul serveur HTTP, sur lequel on branche socket.io.
const httpServer = createServer(app);
createSocketServer(httpServer);

// Les connexions WebSocket qui ne sont pas pour socket.io (en dev : le rechargement auto de Next.js)
// sont confiées à Next.js.
const handleNextUpgrade = nextApp.getUpgradeHandler();
httpServer.on("upgrade", (req, socket, head) => {
  if (!req.url?.startsWith("/socket.io/")) handleNextUpgrade(req, socket, head);
});

httpServer.listen(env.port, "0.0.0.0", () => {
  console.log(`> Prêt sur http://localhost:${env.port} (${env.dev ? "dev" : "production"})`);
});
