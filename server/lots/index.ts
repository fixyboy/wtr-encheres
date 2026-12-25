// Joel · US07 — Création, modification et suppression des lots (REST).
// Les statuts sont modifiés par le moteur d'enchères (US09-US11).
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { Router, type NextFunction, type Request, type Response } from "express";
import multer, { MulterError } from "multer";
import type { BidHistoryEntry, LotSummary } from "../../shared/events";
import { prisma } from "../db";
import { requireAdmin } from "../admin";
import { startAuction } from "../auction";

export const lotsApi = Router();

const imageDirectory = join(process.cwd(), "public", "uploads");
mkdirSync(imageDirectory, { recursive: true });

const imageExtensions = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

const imageUpload = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!imageExtensions.has(file.mimetype)) {
      callback(new Error("Format d'image non pris en charge."));
      return;
    }
    callback(null, true);
  },
});

function receiveImage(req: Request, res: Response, next: NextFunction) {
  imageUpload.single("image")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof MulterError) {
      res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
        error:
          error.code === "LIMIT_FILE_SIZE"
            ? "L'image ne doit pas dépasser 5 Mo."
            : "Champ d'image invalide.",
      });
      return;
    }

    if (error instanceof Error && error.message === "Format d'image non pris en charge.") {
      res.status(400).json({ error: error.message });
      return;
    }

    next(error);
  });
}

type LotFields = {
  title?: string;
  description?: string;
  startPrice?: number;
  durationSec?: number;
  image?: string | null;
};

type LotSummarySource = Pick<LotSummary, "id" | "title" | "status" | "currentPrice"> & {
  endsAt: Date | null;
};

function serializeLot<T extends LotSummarySource>(lot: T): Omit<T, "endsAt"> & LotSummary {
  return { ...lot, endsAt: lot.endsAt?.toISOString() ?? null };
}

function parseInteger(value: unknown, minimum: number): number | undefined {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^\d+$/.test(value.trim())
        ? Number(value)
        : NaN;

  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > 2_147_483_647) {
    return undefined;
  }

  return parsed;
}

function validImageReference(value: string): boolean {
  const image = value.trim();
  if (image.length === 0 || image.length > 2048) return false;

  if (/^\/lots\/[a-zA-Z0-9_-]+\.(svg|png|jpe?g|webp|gif)$/i.test(image)) return true;
  if (/^\/api\/lots\/images\/[a-f0-9-]{36}\.(jpg|png|webp|gif)$/i.test(image)) return true;

  try {
    const url = new URL(image);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function parseLotFields(
  bodyValue: unknown,
  hasUpload: boolean,
  creating: boolean,
): { fields: LotFields } | { error: string } {
  if (typeof bodyValue !== "object" || bodyValue === null || Array.isArray(bodyValue)) {
    return { error: "Données invalides." };
  }

  const body = bodyValue as Record<string, unknown>;
  const allowedFields = new Set(["title", "description", "startPrice", "durationSec", "image"]);
  if (Object.keys(body).some((key) => !allowedFields.has(key))) {
    return { error: "Champ inconnu ou non modifiable." };
  }

  if (hasUpload && Object.hasOwn(body, "image")) {
    return { error: "Envoyez un fichier image ou une URL, pas les deux." };
  }

  const fields: LotFields = {};

  if (creating || Object.hasOwn(body, "title")) {
    if (typeof body.title !== "string") return { error: "Le nom du lot est obligatoire." };
    const title = body.title.trim();
    if (title.length === 0 || title.length > 150) {
      return { error: "Le nom doit contenir entre 1 et 150 caractères." };
    }
    fields.title = title;
  }

  if (creating || Object.hasOwn(body, "description")) {
    const description = creating && body.description === undefined ? "" : body.description;
    if (typeof description !== "string" || description.length > 5000) {
      return { error: "La description ne doit pas dépasser 5000 caractères." };
    }
    fields.description = description.trim();
  }

  if (creating || Object.hasOwn(body, "startPrice")) {
    const startPrice = parseInteger(body.startPrice, 1);
    if (startPrice === undefined) {
      return { error: "Le prix de départ doit être un entier positif." };
    }
    fields.startPrice = startPrice;
  }

  if (creating || Object.hasOwn(body, "durationSec")) {
    const durationSec = parseInteger(body.durationSec, 30);
    if (durationSec === undefined) {
      return { error: "La durée doit être un entier d'au moins 30 secondes." };
    }
    fields.durationSec = durationSec;
  }

  if (hasUpload) {
    fields.image = null;
  } else if (creating || Object.hasOwn(body, "image")) {
    const image = body.image;
    if (image === null || image === "" || (creating && image === undefined)) {
      fields.image = null;
    } else if (typeof image === "string" && validImageReference(image)) {
      fields.image = image.trim();
    } else {
      return { error: "L'image doit être une URL HTTP(S) ou un chemin /lots/ valide." };
    }
  }

  return { fields };
}

async function saveImage(file: Express.Multer.File): Promise<{ path: string; url: string }> {
  const extension = imageExtensions.get(file.mimetype);
  if (!extension) throw new Error("Format d'image non pris en charge.");

  const filename = `${randomUUID()}.${extension}`;
  const path = join(imageDirectory, filename);
  await writeFile(path, file.buffer, { flag: "wx" });
  return { path, url: `/api/lots/images/${filename}` };
}

function storedImagePath(image: string | null): string | undefined {
  const filename = image?.match(/^\/api\/lots\/images\/([a-f0-9-]{36}\.(jpg|png|webp|gif))$/)?.[1];
  return filename ? join(imageDirectory, filename) : undefined;
}

lotsApi.get("/images/:filename", (req, res) => {
  const { filename } = req.params;
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/.test(filename)) {
    res.status(404).json({ error: "Image introuvable." });
    return;
  }

  const path = join(imageDirectory, filename);
  if (!existsSync(path)) {
    res.status(404).json({ error: "Image introuvable." });
    return;
  }

  res.sendFile(path);
});

lotsApi.get("/", async (_req, res) => {
  try {
    const lots = await prisma.lot.findMany({ orderBy: { id: "asc" } });
    res.json(lots.map(serializeLot));
  } catch (error) {
    console.error("Consultation des lots :", error);
    res.status(500).json({ error: "Impossible de charger les lots." });
  }
});

lotsApi.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Identifiant invalide." });
    return;
  }

  try {
    const lot = await prisma.lot.findUnique({
      where: { id },
      include: {
        winner: {
          select: { id: true, name: true, role: true },
        },
        bids: {
          orderBy: { id: "desc" },
          include: {
            user: {
              select: { id: true, name: true, role: true },
            },
          },
        },
      },
    });
    if (!lot) {
      res.status(404).json({ error: "Lot introuvable." });
      return;
    }

    const bids: BidHistoryEntry[] = lot.bids.map((bid) => ({
      id: bid.id,
      amount: bid.amount,
      bidder: bid.user,
      createdAt: bid.createdAt.toISOString(),
    }));
    res.json({ ...serializeLot(lot), bids });
  } catch (error) {
    console.error("Consultation du lot :", error);
    res.status(500).json({ error: "Impossible de charger ce lot." });
  }
});

lotsApi.post("/:id/start", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Identifiant invalide." });
    return;
  }

  try {
    const result = await startAuction(id);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    res.json(result.lot);
  } catch (error) {
    console.error("Lancement de l'enchère :", error);
    res.status(500).json({ error: "Impossible de lancer cette vente." });
  }
});

lotsApi.post("/", requireAdmin, receiveImage, async (req, res) => {
  const parsed = parseLotFields(req.body, Boolean(req.file), true);
  if ("error" in parsed) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  const { title, description, startPrice, durationSec } = parsed.fields;
  if (title === undefined || startPrice === undefined || durationSec === undefined) {
    res.status(400).json({ error: "Le nom, le prix et la durée sont obligatoires." });
    return;
  }

  let uploadedImage: { path: string; url: string } | undefined;
  try {
    if (req.file) {
      uploadedImage = await saveImage(req.file);
      parsed.fields.image = uploadedImage.url;
    }

    const lot = await prisma.lot.create({
      data: {
        title,
        description: description ?? "",
        startPrice,
        currentPrice: startPrice,
        durationSec,
        image: parsed.fields.image ?? null,
      },
    });

    res.status(201).json(serializeLot(lot));
  } catch (error) {
    if (uploadedImage) await rm(uploadedImage.path, { force: true });
    console.error("Création du lot :", error);
    res.status(500).json({ error: "Impossible de créer le lot." });
  }
});

lotsApi.patch("/:id", requireAdmin, receiveImage, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Identifiant invalide." });
    return;
  }

  const parsed = parseLotFields(req.body, Boolean(req.file), false);
  if ("error" in parsed) {
    res.status(400).json({ error: parsed.error });
    return;
  }
  if (Object.keys(parsed.fields).length === 0) {
    res.status(400).json({ error: "Indiquez au moins un champ à modifier." });
    return;
  }

  try {
    const currentLot = await prisma.lot.findUnique({
      where: { id },
      select: { id: true, status: true, image: true },
    });
    if (!currentLot) {
      res.status(404).json({ error: "Lot introuvable." });
      return;
    }
    if (currentLot.status === "OPEN") {
      res.status(409).json({ error: "Les lots dont les enchères sont en cours ne peuvent pas être modifiés." });
      return;
    }

    let uploadedImage: { path: string; url: string } | undefined;
    try {
      if (req.file) {
        uploadedImage = await saveImage(req.file);
        parsed.fields.image = uploadedImage.url;
      }

      const data = {
        ...parsed.fields,
        ...(parsed.fields.startPrice === undefined || currentLot.status === "CLOSED"
          ? {}
          : { currentPrice: parsed.fields.startPrice }),
      };

      const lot = await prisma.lot.update({ where: { id }, data });
      const previousImagePath = storedImagePath(currentLot.image);
      const nextImagePath = storedImagePath(lot.image);
      if (previousImagePath && previousImagePath !== nextImagePath) {
        try {
          await rm(previousImagePath, { force: true });
        } catch (error) {
          console.error("Nettoyage de l'ancienne image du lot :", error);
          res.status(500).json({
            error: "Lot modifié, mais impossible de supprimer l'ancienne image.",
          });
          return;
        }
      }
      res.json(serializeLot(lot));
    } catch (error) {
      if (uploadedImage) await rm(uploadedImage.path, { force: true });
      throw error;
    }
  } catch (error) {
    console.error("Modification du lot :", error);
    res.status(500).json({ error: "Impossible de modifier le lot." });
  }
});

lotsApi.delete("/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Identifiant invalide." });
    return;
  }

  try {
    const lot = await prisma.lot.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        image: true,
        _count: { select: { bids: true, messages: true, bans: true } },
      },
    });
    if (!lot) {
      res.status(404).json({ error: "Lot introuvable." });
      return;
    }
    if (
      lot.status !== "PENDING" ||
      lot._count.bids > 0 ||
      lot._count.messages > 0 ||
      lot._count.bans > 0
    ) {
      res.status(409).json({ error: "Seuls les lots en attente sans activité peuvent être supprimés." });
      return;
    }

    await prisma.lot.delete({ where: { id } });
    const imagePath = storedImagePath(lot.image);
    if (imagePath) await rm(imagePath, { force: true });
    res.status(204).end();
  } catch (error) {
    console.error("Suppression du lot :", error);
    res.status(500).json({ error: "Impossible de supprimer le lot." });
  }
});
