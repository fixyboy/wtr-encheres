// Les variables d'environnement, lues une seule fois et vérifiées au démarrage.
// En local, elles viennent du fichier .env ; dans Docker, de compose.yaml. Liste complète : .env.example
import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variable d'environnement manquante : ${name} (voir .env.example)`);
  return value;
}

export const env = {
  dev: process.env.NODE_ENV !== "production",
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
};
