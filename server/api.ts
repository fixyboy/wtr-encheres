import { Router } from "express";
import { prisma } from "./db";
import { authApi, loadUser } from "./auth";
import { newsApi } from "./news";
import { lotsApi } from "./lots";
import { adminApi } from "./admin";

export const apiRouter = Router();
apiRouter.use(loadUser);

apiRouter.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "ok" });
  } catch {
    res.status(503).json({ ok: false, db: "injoignable" });
  }
});

apiRouter.use("/auth", authApi); 
apiRouter.use("/news", newsApi); 
apiRouter.use("/lots", lotsApi); //   Joel  · US07-US09 lots (CRUD, consultation, lancement)
apiRouter.use("/admin", adminApi); // Fouad · US12-US13 espace admin, données du tableau de bord
