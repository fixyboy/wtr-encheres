# Enchères en direct

Projet final du module **Web Temps Réel** (ESGI 2026-2027) : un site d'enchères en direct où chaque lot se vend en
quelques minutes devant des enchérisseurs connectés en même temps. WebSocket (socket.io) pour les salles, le chat,
les offres et la modération ; SSE pour le fil d'actualités, les notifications et le tableau de bord.

- [`docs/PROJET.md`](docs/PROJET.md) : le plan (le sujet, le barème, la stack, le contrat d'événements, qui code où) ;
- [`docs/USER-STORIES.md`](docs/USER-STORIES.md) : les 16 user stories et qui les fait ;
- [`PROGRESS.md`](PROGRESS.md) : l'avancement ;
- [`journal/`](journal/README.md) : le journal des décisions (une fiche par choix de conception).

## Équipe

| Prénom | NOM       | Classe        | User stories                                                           |
| ------ | --------- | ------------- | ---------------------------------------------------------------------- |
| Fouad  | HASSANEIN | _à compléter_ | US12-US16 : espace admin, tableau de bord, modération, notifications   |
| Joel   | NGOUBE    | _à compléter_ | US07-US11 : lots, lancement, offres, clôture                           |
| Aimé   | KAFANDOU  | _à compléter_ | US01-US06 : connexion, salons, présence, chat, supervision, actualités |

## Stack

Next.js 16 (App Router) servi par un serveur **Express** qui porte aussi **socket.io** et les flux **SSE**
([D-003](journal/D-003-nextjs.md)) · TypeScript · PostgreSQL 17 + Prisma 7 · Tailwind CSS 4 + shadcn/ui · Docker Compose
([D-005](journal/D-005-socle-technique.md)).

## Lancer le projet

Il faut seulement **Docker** (avec Docker Compose).

```bash
git clone https://github.com/fixyboy/wtr-encheres.git
cd wtr-encheres
cp .env.example .env          # facultatif : sans .env, les valeurs par défaut sont les mêmes
docker compose up --build -d
```

Puis ouvrir **http://localhost:3000**. Le premier build prend 1 à 2 minutes.

Au démarrage, le conteneur de l'application crée les tables (migrations Prisma) puis charge les fixtures, tout seul.
Pour arrêter : `docker compose down` (les données restent). Pour tout effacer, base comprise : `docker compose down -v`.

> La page d'accueil présente une **maquette du catalogue**. Les lots, actualités et salons affichés sur les
> nouvelles pages sont des exemples : les actions ne sont pas encore reliées aux modules métier. Le tableau de bord
> administrateur conserve ses données REST/SSE. Le diagnostic HTTP, socket.io et SSE reste accessible sur `/status`.

### Pour coder : le mode dev

```bash
npm run docker:dev
```

Même chose, mais en mode développement : quand tu enregistres un fichier, il est copié dans le conteneur et la page se
recharge toute seule (Compose Watch). Les changements dans `server/` redémarrent le serveur. Si tu modifies
`package.json`, l'image est reconstruite. Le site est toujours sur http://localhost:3000.

Pour que l'éditeur connaisse les types (autocomplétion, erreurs), installe aussi les dépendances sur ta machine :
`npm install` (il faut Node 22 ou plus).

### Les commandes utiles

| Commande                                      | Ce qu'elle fait                                                                                    |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `docker compose up --build -d`                | lance le site comme en soutenance (build de production)                                            |
| `npm run docker:dev`                          | lance le site en mode dev, avec rechargement automatique                                           |
| `docker compose logs -f app`                  | affiche les logs du serveur                                                                        |
| `npm run typecheck` / `npm run lint`          | vérifie les types / le style du code (à lancer avant une PR)                                       |
| `npm run db:migrate -- --name mon-changement` | après une modification de `prisma/schema.prisma` : crée la migration (la base Docker doit tourner) |
| `npm run db:studio`                           | ouvre Prisma Studio pour voir et modifier les données                                              |
| `npx shadcn@latest add dialog`                | ajoute un composant shadcn/ui dans `components/ui/`                                                |

## Variables d'environnement

Toutes sont dans [`.env.example`](.env.example), expliquées ligne par ligne, avec des valeurs qui marchent en local.

| Variable                                            | Valeur locale                             | À quoi elle sert                                                                                                    |
| --------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `wtr`                                     | utilisateur, mot de passe et nom de la base, créés au premier démarrage                                             |
| `DB_PORT`                                           | `5433`                                    | port de Postgres sur ta machine (5433 pour ne pas gêner un Postgres déjà installé)                                  |
| `DATABASE_URL`                                      | `postgresql://wtr:wtr@localhost:5433/wtr` | adresse de la base vue depuis ta machine (Prisma Studio, migrations). Dans Docker, elle est remplacée par `db:5432` |
| `APP_PORT`                                          | `3000`                                    | port du site sur ta machine                                                                                         |
| `JWT_SECRET`                                        | `secret-local-a-changer`                  | clé qui signe le cookie de connexion. En ligne, mettre une longue valeur aléatoire                                  |

## Fixtures

Elles se chargent **toutes seules** à chaque démarrage du conteneur (`prisma/seed.ts`). Le script ne crée que ce qui
manque : on peut le relancer sans créer de doublons. Pour le relancer à la main : `docker compose exec app npx prisma db seed`.

Contenu : 1 commissaire-priseur, 3 enchérisseurs, 3 lots en attente (une montre Lip, une affiche du Tour de France
1952, un vélo Peugeot PX10) et 2 actualités.

## Comptes de test

| Rôle                          | E-mail                | Mot de passe |
| ----------------------------- | --------------------- | ------------ |
| Commissaire-priseur (`ADMIN`) | `admin@encheres.test` | `Admin123!`  |
| Enchérisseur (`USER`)         | `alice@encheres.test` | ` `          |
| Enchérisseur (`USER`)         | `bob@encheres.test`   | `User123!`   |
| Enchérisseur (`USER`)         | `chloe@encheres.test` | `User123!`   |

La page de connexion arrive avec US01 (Aimé). Pour tester à plusieurs : un navigateur normal + une fenêtre privée.

## Comment le code est rangé

```
server/index.ts    démarre tout : Express (API + SSE), socket.io, puis Next.js pour les pages
server/<module>/   un dossier par module, chacun le sien (voir le tableau)
shared/events.ts   le contrat : tous les événements WebSocket et SSE, typés, partagés navigateur/serveur
prisma/            le schéma de la base, les migrations, les fixtures
app/               les pages Next.js        components/   les composants React (ui/ = shadcn)
lib/               côté navigateur : la connexion socket.io et le hook SSE
```

| Qui   | Dossiers serveur                                                          |
| ----- | ------------------------------------------------------------------------- |
| Aimé  | `server/auth/` (US01), `server/rooms/` (US02-US05), `server/news/` (US06) |
| Joel  | `server/lots/` (US07-US08), `server/auction/` (US09-US11)                 |
| Fouad | `server/admin/` (US12-US15), `server/notifications/` (US16)               |

Chaque fichier `server/<module>/index.ts` est **déjà branché** sur le serveur : il commence par un commentaire qui
dit à qui il est, ses user stories, les routes et les événements prévus. Il reste à le remplir. Les pages à créer, les
routes et les points de contact entre modules : [`docs/PROJET.md`](docs/PROJET.md) §4 et §5.

## Site déployé

_À venir (bonus)._

## Contribuer

On ne pousse jamais directement sur `main` : une branche par fonctionnalité (`feat/us01-connexion`…), une pull
request que chacun peut merger ([D-004](journal/D-004-tout-le-monde-merge.md)). Avant de merger :
`docker compose up --build -d` doit marcher, sinon le projet prend 0/20. Détails dans
[`docs/PROJET.md` §6](docs/PROJET.md#6-organisation-git).
