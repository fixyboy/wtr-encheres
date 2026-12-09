# Enchères en direct : le plan du projet

> Le document de cadrage du groupe. Il dit ce qu'on construit, ce qui est noté, la stack, et qui fait quoi.
> L'avancement au jour le jour est dans [`PROGRESS.md`](../PROGRESS.md).
> Le sujet officiel (PDF) est partagé dans le groupe, il n'est pas mis sur ce dépôt public.

## 1. En bref

Projet final du module **Web Temps Réel** (ESGI 2026-2027), en groupe de 3, sur notre temps libre.

On prend le thème proposé par le sujet : **un site d'enchères en direct**. Chaque lot se vend en quelques minutes,
devant des enchérisseurs connectés en même temps.

- **Enchérisseur** (rôle `USER`) : rejoint la salle d'un lot, discute, fait des offres.
- **Commissaire-priseur** (rôle `ADMIN`) : crée les lots, publie des annonces, suit l'activité, exclut un enchérisseur.

Les règles d'un lot :

- un lot a un **prix de départ** et une **durée** ;
- le **compte à rebours est tenu par le serveur** (jamais par le navigateur) ;
- une offre dans les **30 dernières secondes** prolonge le lot de **30 secondes** ;
- une offre est **refusée** si elle ne dépasse pas le prix courant, ou si le lot est clos.

## 2. Ce qui est noté (/17 + 3 bonus = /20)

| Fonctionnalité | Technique imposée | Points | Qui |
|---|---|---|---|
| Salon en direct : la salle d'un lot, son chat, la liste des présents | WebSocket | 2 | Aimé (US02-US04) |
| Interaction en direct : l'offre, validée par le serveur (confirmation ou refus motivé), vue par toute la salle | WebSocket | 2 | Joel (US09-US11) |
| Fil d'actualités : les annonces du commissaire-priseur | SSE | 1 | Aimé (US06) |
| Notifications, sur n'importe quelle page : « Vous avez été surenchéri », « Vous avez remporté le lot » | SSE | 2 | Fouad (US16) |
| Publication d'actualités (admin), reçue en direct par tous | SSE | 1 | Aimé (US06) |
| Tableau de bord (admin) : ventes en cours, prix courant, nombre d'enchérisseurs par salle | SSE | 1 | Fouad (US13-US14) |
| Modération (admin) : exclure un enchérisseur d'une salle, il ne peut plus y écrire | WebSocket | 1 | Fouad (US15) |
| **Suivi de projet** en cours : lancé avec `docker compose up --build -d`, ce qui marche est montré en direct | | 2 | tous |
| **Soutenance, démo** : toutes les fonctionnalités, comptes de test, **au moins 2 navigateurs en même temps** | | 3 | tous |
| **Soutenance, choix techniques** : pour chaque fonctionnalité, ce qui passe sur SSE ou WebSocket, et pourquoi | | 2 | chacun ses user stories |

**Bonus** (comptent seulement s'ils sont montrés en soutenance) :

| Bonus | Technique | Points | Qui |
|---|---|---|---|
| « En train d'écrire » dans un salon | WebSocket | 0,5 | à prendre (§5) |
| Envoi d'images dans un salon, par la connexion WebSocket (pas d'upload HTTP à part) | WebSocket | 0,5 | à prendre (§5) |
| Reprise après coupure : on rejoint seul ses salons et on récupère les messages manqués | WebSocket | 0,5 | à prendre (§5) |
| Messages privés à un membre d'un salon, reçus même s'il a plusieurs onglets | WebSocket | 0,5 | à prendre (§5) |
| Site déployé en ligne, URL dans le README, SSE et WebSocket marchent une fois déployés | | 1 | à prendre (§5) |

### ⚠️ Les 3 cas qui donnent 0/20

1. le projet n'est pas sous Docker ;
2. il ne se lance pas avec `docker compose up --build -d` ;
3. les comptes de test ne permettent pas de se connecter.

D'où la règle n°1 du groupe : **`main` doit toujours démarrer.**

Et la règle n°2 ([D-007](../journal/D-007-simplicite.md)) : **une appli simple qui marche, avec ce qu'on a vu en cours,
rien de plus.** Le code le plus court possible, que son auteur sait expliquer ligne par ligne en soutenance ; pas de
librairie ni d'abstraction en plus si la fonctionnalité marche sans.

### Autres contraintes du sujet

- TypeScript côté back **et** côté front.
- Salons, interactions et modération en **WebSocket** ; fil, notifications et tableau de bord en **SSE**.
- **Polling et long polling interdits.**
- Des **fixtures** pour tester vite toutes les fonctionnalités.
- Le **README** contient : prénom, NOM et classe de chacun ; toutes les étapes d'installation, y compris le `.env`
  (chaque variable expliquée, avec une valeur qui marche en local) et un `.env.example` ; comment charger les fixtures ;
  les identifiants de **2 comptes de test, un par rôle** ; l'URL du site déployé (bonus).

## 3. La stack

> Passage à **Next.js** décidé par Fouad le 1er décembre : voir [D-003](../journal/D-003-nextjs.md) (option B).

| Couche | Choix | Pourquoi |
|---|---|---|
| Pages | **Next.js (App Router)**, TypeScript | Routing par dossiers. Le layout racine reste monté d'une page à l'autre : **une** connexion SSE reste ouverte partout, ce que demandent les notifications. |
| Serveur | **Express**, en « custom server » de Next.js | Express garde l'API, socket.io et les flux SSE (le code du cours) et passe toutes les autres requêtes à Next.js. Un seul processus, une seule adresse. |
| WebSocket | **socket.io**, branché sur le serveur HTTP d'Express | Salles par lot et par utilisateur ; accusé de réception pour accepter ou refuser une offre. |
| SSE | routes Express (`text/event-stream`) | Pas besoin de librairie, exactement le code de la séance 4. |
| Base | **PostgreSQL + Prisma** | Postgres tourne dans Docker ; le `seed` de Prisma sert de fixtures. |
| Auth | e-mail + mot de passe (bcrypt), **JWT dans un cookie httpOnly** | Le même cookie marche pour l'API, pour SSE (`EventSource` envoie les cookies) et pour socket.io (middleware). |
| Lancement | **Docker Compose** : `app` + `db` | Obligatoire. Une seule commande, sinon 0. |

### Une seule origine

Le point d'entrée est `server/index.ts` : il crée Express, branche socket.io et les routes `/api` et `/sse`, puis confie
**toutes les autres requêtes à Next.js**, qui rend les pages. Tout est sur la même adresse : le cookie de connexion passe
partout et il n'y a pas de CORS à gérer. Les composants qui ouvrent `EventSource` ou socket.io sont des composants
client (`"use client"`), puisque ces connexions n'existent que dans le navigateur.

```
Navigateur ── HTTP /api ──────────► Express ──► toutes les autres URL : Next.js (les pages)
           ◄═ WebSocket (socket.io) ═►          (salle, chat, offres, exclusion)
           ◄── SSE /sse ───────────────          (fil d'actus, notifications, tableau de bord)
                                      │
                                   PostgreSQL
```

### Arborescence

```
wtr-encheres/
├─ compose.yaml           app + db (soutenance : docker compose up --build -d)
├─ compose.dev.yaml       mode dev dans Docker, avec rechargement auto
├─ Dockerfile             une image, deux cibles : dev et prod
├─ docker/entrypoint.sh   au démarrage du conteneur : migrations + fixtures
├─ .env.example
├─ README.md              noms, installation, fixtures, comptes de test
├─ PROGRESS.md            l'avancement
├─ docs/                  PROJET.md (ce fichier), USER-STORIES.md (le découpage)
├─ journal/               les décisions (ADR)
├─ prisma/                schema.prisma, migrations/, seed.ts (fixtures)
├─ shared/
│  └─ events.ts           le contrat : tous les événements WebSocket et SSE, typés
├─ server/                le serveur Node (lancé avec tsx)
│  ├─ index.ts            Express + socket.io + SSE, puis Next.js pour les pages
│  ├─ api.ts, sse.ts, socket.ts   branchent les modules ci-dessous (socle)
│  ├─ env.ts, db.ts, lib/sse-hub.ts
│  ├─ auth/               Aimé  · US01
│  ├─ rooms/              Aimé  · US02-US05
│  ├─ news/               Aimé  · US06
│  ├─ lots/               Joel  · US07-US08
│  ├─ auction/            Joel  · US09-US11
│  ├─ admin/              Fouad · US12-US15
│  └─ notifications/      Fouad · US16
├─ app/                   Next.js (App Router) : les pages
├─ components/            composants React (ui/ = shadcn)
└─ lib/                   côté navigateur : socket.ts, use-event-source.ts, utils.ts
```

### Les données (dans `prisma/schema.prisma`, première version à ajuster par chacun)

- **User** : id, email, passwordHash, name, role (`USER` | `ADMIN`)
- **Lot** : id, title, description, startPrice, currentPrice, durationSec, endsAt, status (`PENDING` | `OPEN` | `CLOSED`), winnerId
- **Bid** : id, lotId, userId, amount, createdAt
- **Message** : id, lotId, userId, text, image (bonus), createdAt
- **News** : id, title, body, createdAt
- **Ban** : lotId, userId (un enchérisseur exclu d'une salle)

## 4. Le contrat d'événements (`shared/events.ts`)

C'est **le** fichier qui permet de travailler à 3 en parallèle : le serveur et les pages l'importent, donc
TypeScript vérifie que tout le monde parle le même langage (`Server<ClientToServerEvents, ServerToClientEvents>`).
**Brouillon, à valider ensemble.** Toute modification passe par une petite PR à part.

**Salles socket.io** : `rooms.lot(id)` (`lot:<id>`) pour la salle d'un lot ; `rooms.user(id)` (`user:<id>`) pour tous
les onglets d'un utilisateur (messages privés, exclusion, même avec plusieurs onglets ouverts).

### WebSocket : client → serveur

| Événement | Données | Réponse (ack) | Qui |
|---|---|---|---|
| `room:join` | `{ lotId }` | `{ ok, lot, members, messages }` ou `{ ok: false, reason }` | Aimé · US02 |
| `room:leave` | `{ lotId }` | | Aimé · US02 |
| `chat:send` | `{ lotId, text }` | `{ ok }` ou `{ ok: false, reason }` | Aimé · US04 |
| `bid:place` | `{ lotId, amount }` | `{ ok: true }` ou `{ ok: false, reason: "TROP_BAS" \| "LOT_CLOS" \| "EXCLU" \| "NON_CONNECTE" }` | Joel · US10 |
| `mod:kick` (admin) | `{ lotId, userId }` | `{ ok }` | Fouad · US15 |
| `chat:typing` (bonus) | `{ lotId, typing }` | | bonus |
| `dm:send` (bonus) | `{ toUserId, text }` | `{ ok }` | bonus |

### WebSocket : serveur → client

| Événement | Données | Qui le reçoit | Qui |
|---|---|---|---|
| `room:members` | `{ lotId, members }` | la salle | Aimé · US03 |
| `chat:message` | `{ lotId, message }` | la salle | Aimé · US04 |
| `bid:new` | `{ lotId, amount, bidder, endsAt }` | la salle | Joel · US10 |
| `lot:closed` | `{ lotId, winner, finalPrice }` | la salle | Joel · US11 |
| `room:kicked` | `{ lotId }` | l'exclu (tous ses onglets) | Fouad · US15 |
| `chat:typing` (bonus) | `{ lotId, user, typing }` | la salle sauf l'auteur | bonus |
| `dm:message` (bonus) | `{ from, text }` | `user:<id>` du destinataire | bonus |

### SSE (serveur → client uniquement)

| Flux | Événements | Qui le reçoit | Qui |
|---|---|---|---|
| `GET /sse/news` | `news` `{ id, title, body, createdAt }` | tout le monde | Aimé · US06 |
| `GET /sse/me` | `outbid` `{ lotId, title, amount }`, `won` `{ lotId, title, price }`, `lot-event` | l'utilisateur connecté | Fouad · US16 |
| `GET /sse/admin` | `stats` `{ connectedUsers, lots: [{ id, title, status, currentPrice, endsAt, bidders }] }` (`bidders` = la liste des enchérisseurs de la salle) | admin | Fouad · US14 |
| `GET /sse/system` | `hello`, `tick` | la page de statut provisoire | socle |

### HTTP classique (pas du temps réel)

| Routes | Qui |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Aimé · US01 |
| `GET /api/news`, `POST /api/news` (admin, déclenche l'événement SSE `news`) | Aimé · US06 |
| `GET /api/lots`, `GET /api/lots/:id`, `POST` / `PATCH` / `DELETE /api/lots/:id` (admin), lancement d'une vente | Joel · US07-US09 |
| `GET /api/admin/check`, `GET /api/admin/dashboard` (admin) | Fouad · US12-US13 |
| `GET /api/health` | socle |

### Les points de contact entre les modules

- **Fouad expose** `notify(userId, event, data)` (`server/notifications`) : **Joel** l'appelle (surenchéri, lot
  remporté), et le bonus « messages privés » aussi.
- **Fouad expose** `pushDashboard()` (`server/admin`) : **Joel** l'appelle après une offre, un lancement ou une clôture.
  La présence, elle, est lue directement dans les salles socket.io (`rooms.lot(id)`) : rien à faire pour **Aimé**.
- **Fouad expose** `requireAdmin` (`server/admin`) : le middleware Express qui réserve une route au commissaire-priseur
  (les routes admin de Joel et d'Aimé peuvent s'en servir).
- **Exclusion (US15)** : un middleware `socket.use` de Fouad refuse `room:join`, `chat:send` et `bid:place` à un exclu
  (réponse `{ ok: false, reason: "EXCLU" }`) : **Aimé** et **Joel** n'ont rien à vérifier.
- **Ce que le code de Fouad attend de la connexion d'Aimé (US01)** : l'utilisateur connecté (`PublicUser`) dans
  `res.locals.user` pour `/api` et `/sse`, et dans `socket.data.user` pour socket.io. Après la connexion, recharger la
  page (`window.location`) pour que le flux des notifications s'ouvre avec le cookie.
- **Tout le monde** s'appuie sur la connexion d'**Aimé** (US01) : un middleware Express pour `/api` et `/sse`, un
  middleware socket.io qui remplit `socket.data.user`.
- **Aimé (US05 supervision) et Fouad (US15 modération)** travaillent sur la même vue admin d'un salon : se mettre
  d'accord sur la page avant de coder.

## 5. Le découpage

Décidé par l'équipe le 1er décembre : **16 user stories**, détaillées (front et back) dans
[`docs/USER-STORIES.md`](USER-STORIES.md). La décision : [D-006](../journal/D-006-decoupage-equipe.md).

| Qui | User stories | Points du barème portés |
|---|---|---|
| **Aimé** | US01 connexion et rôles · US02 salons · US03 présence · US04 chat · US05 supervision · US06 fil d'actualités | salon en direct (2), fil (1), publication (1) |
| **Joel** | US07 gestion des lots · US08 consultation · US09 lancement et compte à rebours · US10 offres · US11 clôture | interaction en direct (2) |
| **Fouad** | US12 espace admin · US13 tableau de bord · US14 tableau de bord en direct · US15 modération · US16 notifications | notifications (2), tableau de bord (1), modération (1) ; et le socle |

### Qui code où

Chacun a ses dossiers, pour éviter les conflits de merge :

| Qui | Serveur | Pages et composants (à créer) |
|---|---|---|
| Aimé | `server/auth/`, `server/rooms/`, `server/news/` | `app/(auth)/login/`, `app/(auth)/register/`, `app/news/`, `app/admin/news/`, `app/admin/rooms/` (avec Fouad), `components/room/` |
| Joel | `server/lots/`, `server/auction/` | `app/page.tsx` (liste des lots, remplace la page de statut), `app/lots/[id]/`, `app/admin/lots/`, `components/auction/` |
| Fouad | `server/admin/`, `server/notifications/` | `app/admin/layout.tsx`, `app/admin/page.tsx` (tableau de bord), `components/admin/`, `components/notifications/` |
| Socle (partagé) | `server/index.ts`, `api.ts`, `sse.ts`, `socket.ts`, `lib/`, `prisma/`, `shared/events.ts` | `app/layout.tsx`, `lib/`, `components/ui/` (shadcn) |

Les fichiers du socle sont **déjà branchés** sur chaque module : en principe, personne n'a besoin d'y toucher. Si c'est
nécessaire (nouvel événement dans `shared/events.ts`, changement du schéma Prisma), on prévient le groupe et on fait
une petite PR à part.

**Ordre conseillé** : **US01 (connexion) d'abord**, car presque tout en dépend (rôles, espace admin, salons
authentifiés, notifications personnelles). En attendant, chacun avance sur ses pages et sa logique avec les comptes de
test.

### Bonus, pas encore attribués

Suggestion selon la charge (Aimé a déjà 6 user stories, dont la connexion qui bloque tout le monde) :

| Bonus | Points | Suggestion |
|---|---|---|
| Site déployé | 1 | Fouad (son VPS) |
| Messages privés | 0,5 | Fouad (mêmes salles `user:<id>` que la modération) |
| Reprise après coupure | 0,5 | Joel |
| « En train d'écrire », images dans le chat | 0,5 + 0,5 | le premier qui a fini, en accord avec Aimé (c'est son chat) |

## 6. Organisation Git

- **`main` démarre toujours** avec `docker compose up --build -d`. On ne pousse jamais directement dessus.
- Une branche par fonctionnalité : `feat/a-chat`, `feat/b-offres`, `feat/c-notifications`…
- Une **pull request** par branche ; **chacun peut merger sa PR** (pas d'approbation obligatoire, voir
  [D-004](../journal/D-004-tout-le-monde-merge.md)). Relire les PR des autres reste conseillé.
- Avant de merger : `docker compose up --build -d` marche, et la fonctionnalité marche sur 2 navigateurs.
- Chacun commite **son propre code**, avec des messages clairs : l'historique montre qui a fait quoi.
- Quand une fonctionnalité est mergée, on met à jour [`PROGRESS.md`](../PROGRESS.md) dans la même PR.

## 7. Planning

| Quand | Quoi |
|---|---|
| Kick-off (cette semaine) | valider le contrat d'événements (§4) et attribuer les bonus ; stack et découpage sont faits |
| ✅ 1er décembre | le socle : Docker, Postgres + Prisma, fixtures, squelette Next.js + Express + socket.io + SSE, README |
| Semaines 2-3 | US01 (connexion) en priorité, puis les user stories de chacun en parallèle |
| **Suivi de projet** (date donnée en cours : _à compléter_) | montrer en direct tout ce qui marche déjà (2 points) |
| Après le suivi | finir, bonus, déploiement |
| Semaine avant la soutenance | répétition : démo complète sur 2 navigateurs, chacun explique ses choix techniques |
| **Soutenance** (janvier : _à compléter_) | démo + questions sur le code |

## 8. Une fonctionnalité est « finie » quand…

- elle marche avec les comptes de test, sur **2 navigateurs ouverts en même temps** ;
- les fixtures contiennent ce qu'il faut pour la montrer tout de suite ;
- elle est mergée dans `main` et cochée dans `PROGRESS.md` ;
- son auteur sait expliquer **ce qui passe sur la connexion** (SSE ou WebSocket) **et pourquoi cette technique convient**.
