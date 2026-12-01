// Le client Prisma, partagé par tout le serveur (et par prisma/seed.ts).
// Prisma 7 parle à PostgreSQL à travers un « adapter » : ici le driver pg.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Variable d'environnement manquante : DATABASE_URL (voir .env.example)");

export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
