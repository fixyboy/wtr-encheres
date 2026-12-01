// Joel · US07 et US08 — Les lots (REST)
//   US07 Gestion des lots (admin) : créer, modifier, supprimer un lot (nom, description, image, prix de départ,
//        durée), valider les données, gérer les statuts (PENDING → OPEN → CLOSED).
//   US08 Consultation : liste des lots, détails, prix et statuts ; bouton pour rejoindre le salon.
// Le modèle Lot existe déjà (prisma/schema.prisma) avec 3 lots de test. Il n'a pas encore de champ image :
// à ajouter avec une migration (npm run db:migrate -- --name lot-image).
//
// Routes prévues : GET /api/lots, GET /api/lots/:id, POST/PATCH/DELETE /api/lots/:id (admin).
// Le lancement d'une vente (US09) peut passer par ici (POST /api/lots/:id/start) ou par socket.io (voir server/auction).
import { Router } from "express";

export const lotsApi = Router();
