// Socle — L'API HTTP classique (pas du temps réel), montée sur /api.
// Chaque module déclare ses propres routes dans son dossier ; ce fichier ne fait que les brancher.
import { Router } from "express";
import { prisma } from "./db";
import { authApi } from "./auth";
import { newsApi } from "./news";
import { lotsApi } from "./lots";
import { adminApi } from "./admin";

export const apiRouter = Router();

// GET /api/health : le serveur répond et la base est joignable.
apiRouter.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "ok" });
  } catch {
    res.status(503).json({ ok: false, db: "injoignable" });
  }
});

apiRouter.use("/auth", authApi); //   Aimé  · US01 connexion, inscription, rôles
apiRouter.use("/news", newsApi); //   Aimé  · US06 publication et lecture des actus
apiRouter.use("/lots", lotsApi); //   Joel  · US07-US09 lots (CRUD, consultation, lancement)
apiRouter.use("/admin", adminApi); // Fouad · US12-US13 espace admin, données du tableau de bord
