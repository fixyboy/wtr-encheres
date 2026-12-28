# Enchères en direct

Nous avons réalisé ce site dans le cadre du projet final de Web Temps Réel à l’ESGI, pour l’année 2026-2027.

Le principe est simple : un commissaire-priseur prépare les lots et lance les ventes. Les utilisateurs peuvent consulter les objets, rejoindre leur salon, discuter et faire des offres. Le prix, les participants et les messages sont mis à jour en direct.

## Site déployé

Le site est accessible sur [mes-encheres.online](https://mes-encheres.online).

## Notre équipe

| Membre | Classe | Partie prise en charge |
| --- | --- | --- |
| Fouad HASSANEIN | IBC | Espace administrateur, tableau de bord, modération et notifications — US12 à US16 |
| Joel NGOUBE | IW | Gestion et consultation des lots, lancement des ventes, offres et clôture — US07 à US11 |
| Relwendé Aimé KAFANDO | IW | Authentification, salons, présence, chat, supervision et actualités — US01 à US06 |

## Fonctionnement

Un utilisateur peut créer un compte, se connecter et consulter les lots. Chaque lot possède son propre salon, avec la liste des participants et un chat. Il faut rejoindre le salon pour faire une offre.

Le commissaire-priseur gère les lots depuis l’administration et choisit quand lancer une vente. Si une offre valide arrive dans les 30 dernières secondes, l’échéance est prolongée de 30 secondes. À la fin, le serveur clôture la vente et enregistre le gagnant lorsqu’il y a eu des offres.

Le tableau de bord permet de suivre les ventes et les participants. L’administrateur peut aussi exclure un utilisateur d’un salon et publier des actualités. Les enchérisseurs reçoivent une notification lorsqu’ils sont surenchéris ou remportent un lot.

## Technologies utilisées

- Next.js et React pour les pages et les composants.
- TypeScript côté navigateur et côté serveur.
- Express pour l’API REST.
- Socket.IO pour les salons, la présence, le chat, les offres et les exclusions.
- SSE pour les actualités, le tableau de bord et les notifications.
- PostgreSQL et Prisma pour les données.
- Tailwind CSS et shadcn/ui pour l’interface, React Toastify pour les messages de retour.
- Docker Compose pour démarrer l’application et la base de données.

Express sert aussi les pages Next.js. Les pages, l’API et les connexions temps réel passent donc par la même adresse.

## Installation

Docker avec Docker Compose doit être installé et démarré.

```bash
git clone https://github.com/fixyboy/wtr-encheres.git
cd wtr-encheres
```

Copier ensuite `.env.example` vers `.env`. Sous PowerShell :

```powershell
Copy-Item .env.example .env
```

Sous Linux ou macOS :

```bash
cp .env.example .env
```

Puis lancer les conteneurs :

```bash
docker compose up --build -d
```

Le site est accessible sur [http://localhost:3000](http://localhost:3000). La première compilation peut prendre quelques minutes.

Au démarrage, l’application applique les migrations Prisma et charge les données de test. La base et les images importées sont stockées dans des volumes Docker.

Pour arrêter le projet en conservant les données :

```bash
docker compose down
```

## Comptes de test

| Rôle | Adresse e-mail | Mot de passe |
| --- | --- | --- |
| Administrateur | admin@encheres.test | Admin123! |
| Enchérisseur | alice@encheres.test | User123! |
| Enchérisseur | bob@encheres.test | User123! |
| Enchérisseur | chloe@encheres.test | User123! |

Les données de départ comprennent ces quatre comptes, trois lots et deux actualités. Le script de chargement se trouve dans `prisma/seed.ts`.

Pour essayer les échanges entre plusieurs comptes, utiliser deux navigateurs ou une fenêtre privée. La connexion se fait sur `/login` et l’administration se trouve sur `/admin`.

## Développement

Nous utilisons le mode développement de Docker Compose pour travailler avec le rechargement automatique :

```bash
docker compose -f compose.yaml -f compose.dev.yaml up --build --watch
```

Avec Node.js et npm installés, la même commande est disponible avec `npm run docker:dev`. L’image Docker utilise Node.js 26.

Pour avoir les dépendances et les types dans l’éditeur :

```bash
npm install
```

Après une modification du schéma Prisma, le client peut être régénéré avec :

```bash
npm run db:generate
```

| Commande | Utilisation |
| --- | --- |
| `docker compose logs -f app` | Consulter les logs de l’application |
| `npm run lint` | Vérifier le code avec ESLint |
| `npm run typecheck` | Vérifier les types TypeScript |
| `npm run db:migrate -- --name nom-du-changement` | Créer et appliquer une migration sur la base de développement |
| `npm run db:studio` | Consulter les données avec Prisma Studio |

Les commandes Prisma lancées depuis la machine utilisent `DATABASE_URL` dans `.env`. La base Docker doit être démarrée.

## Configuration

Le fichier `.env.example` contient les valeurs prévues pour le développement local.

| Variable | Valeur par défaut | Utilisation |
| --- | --- | --- |
| `POSTGRES_USER` | `wtr` | Utilisateur PostgreSQL |
| `POSTGRES_PASSWORD` | `wtr` | Mot de passe PostgreSQL |
| `POSTGRES_DB` | `wtr` | Nom de la base |
| `DB_PORT` | `5433` | Port PostgreSQL accessible depuis la machine |
| `DATABASE_URL` | `postgresql://wtr:wtr@localhost:5433/wtr` | Connexion des outils Prisma locaux |
| `APP_PORT` | `3000` | Port du site |
| `JWT_SECRET` | `secret-local-a-changer` | Signature des sessions ; à remplacer pour un déploiement |

Dans le conteneur de l’application, Compose configure la connexion PostgreSQL avec le service `db` sur le port `5432`.

## Organisation du code

```text
app/             Pages de l’application
components/      Composants React
lib/             Fonctions et types utilisés par le frontend
server/auth/     Authentification et sessions
server/rooms/    Salons, participants et messages
server/news/     Publication et consultation des actualités
server/lots/     Gestion et consultation des lots
server/auction/  Offres, échéances et clôture des ventes
server/admin/    Tableau de bord et modération
server/notifications/  Notifications personnelles par SSE
shared/events.ts Événements et données partagés entre client et serveur
prisma/          Schéma, migrations et données de test
```

La page `/status` permet de vérifier les connexions HTTP, Socket.IO et SSE.

## Travail en groupe

Nous travaillons sur des branches par fonctionnalité, puis nous intégrons les changements avec des pull requests. Avant de fusionner, nous vérifions les types, le lint et le démarrage avec Docker. Les fonctionnalités temps réel se vérifient avec plusieurs comptes connectés en même temps.
