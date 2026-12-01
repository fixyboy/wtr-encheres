// Configuration de Prisma 7 : où est le schéma, où sont les migrations, comment charger les fixtures.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Pas obligatoire pour `prisma generate` (build Docker), obligatoire pour les migrations.
    url: process.env.DATABASE_URL,
  },
});
