import { createServer } from "node:http";
import express from "express";
import next from "next";
import { env } from "./env";
import { apiRouter } from "./api";
import { sseRouter } from "./sse";
import { createSocketServer } from "./socket";


const nextApp = next({ dev: env.dev, hostname: "localhost", port: env.port });
const handleNext = nextApp.getRequestHandler();
await nextApp.prepare();


const app = express();
app.use("/api", express.json(), apiRouter);
app.use("/sse", sseRouter);

app.use((req, res) => handleNext(req, res));


const httpServer = createServer(app);
createSocketServer(httpServer);


const handleNextUpgrade = nextApp.getUpgradeHandler();
httpServer.on("upgrade", (req, socket, head) => {
  if (!req.url?.startsWith("/socket.io/")) handleNextUpgrade(req, socket, head);
});

httpServer.listen(env.port, "0.0.0.0", () => {
  console.log(`> Prêt sur http://localhost:${env.port} (${env.dev ? "dev" : "production"})`);
});
