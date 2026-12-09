import { Router } from "express";
import { prisma } from "../db";
import { requireAdmin } from "../admin";
import { Channel } from "../lib/sse-hub";

export const newsApi = Router();
export const newsSse = Router();

export const newsChannel = new Channel();

newsApi.get("/", async (_req, res) => {
  try {
    const news = await prisma.news.findMany({
      orderBy: { id: "desc" },
    });

    res.json(news);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Impossible de charger les actualités.",
    });
  }
});

newsApi.post("/", requireAdmin, async (req, res) => {
  const { title, body } = req.body ?? {};

  if (typeof title !== "string" || typeof body !== "string") {
    return res.status(400).json({
      error: "Le titre et le contenu sont obligatoires.",
    });
  }

  const cleanTitle = title.trim();
  const cleanBody = body.trim();

  if (cleanTitle.length === 0 || cleanTitle.length > 150) {
    return res.status(400).json({
      error: "Le titre doit contenir entre 1 et 150 caractères.",
    });
  }

  if (cleanBody.length === 0 || cleanBody.length > 5000) {
    return res.status(400).json({
      error: "Le contenu doit contenir entre 1 et 5000 caractères.",
    });
  }

  try {
    const news = await prisma.news.create({
      data: {
        title: cleanTitle,
        body: cleanBody,
      },
    });

    const article = {
      ...news,
      createdAt: news.createdAt.toISOString(),
    };

    newsChannel.broadcast("news", article);

    res.status(201).json(article);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Impossible de publier l'actualité.",
    });
  }
});

newsApi.delete("/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Identifiant invalide." });
    return;
  }

  try {
    const result = await prisma.news.deleteMany({
      where: { id },
    });

    if (result.count === 0) {
      res.status(404).json({ error: "Actualité introuvable." });
      return;
    }

    res.status(204).end();
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Impossible de supprimer cette actualité.",
    });
  }
});

newsSse.get("/", (_req, res) => {
  newsChannel.subscribe(res);
});