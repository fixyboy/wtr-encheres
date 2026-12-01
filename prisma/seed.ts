// Les fixtures : comptes de test, lots et actus pour tester tout de suite.
// Lancé automatiquement à chaque démarrage du conteneur (docker/entrypoint.sh) et sans doublons :
// les comptes sont créés s'ils n'existent pas, les lots et actus seulement si la table est vide.
// À la main : npm run db:seed
import bcrypt from "bcryptjs";
import { prisma } from "../server/db";

// Mots de passe des comptes de test (aussi dans le README).
const ADMIN_PASSWORD = "Admin123!";
const USER_PASSWORD = "User123!";

async function main() {
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const userHash = await bcrypt.hash(USER_PASSWORD, 10);

  await prisma.user.upsert({
    where: { email: "admin@encheres.test" },
    update: {},
    create: { email: "admin@encheres.test", name: "Commissaire-priseur", role: "ADMIN", passwordHash: adminHash },
  });

  for (const [email, name] of [
    ["alice@encheres.test", "Alice"],
    ["bob@encheres.test", "Bob"],
    ["chloe@encheres.test", "Chloé"],
  ]) {
    await prisma.user.upsert({ where: { email }, update: {}, create: { email, name, passwordHash: userHash } });
  }

  if ((await prisma.lot.count()) === 0) {
    await prisma.lot.createMany({
      data: [
        { title: "Montre Lip Nautic 1975", description: "Bon état, bracelet d'origine.", startPrice: 120, currentPrice: 120, durationSec: 180 },
        { title: "Affiche du Tour de France 1952", description: "Lithographie, 60 × 80 cm.", startPrice: 80, currentPrice: 80, durationSec: 120 },
        { title: "Vélo Peugeot PX10", description: "Cadre Reynolds 531, à réviser.", startPrice: 300, currentPrice: 300, durationSec: 240 },
      ],
    });
  }

  if ((await prisma.news.count()) === 0) {
    await prisma.news.createMany({
      data: [
        { title: "Bienvenue", body: "Les ventes en direct ouvrent bientôt : préparez vos offres !" },
        { title: "Prochaine vente", body: "Trois lots vintage passent sous le marteau cette semaine." },
      ],
    });
  }

  const [users, lots, news] = await Promise.all([prisma.user.count(), prisma.lot.count(), prisma.news.count()]);
  console.log(`Fixtures OK : ${users} comptes, ${lots} lots, ${news} actus.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
