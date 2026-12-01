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

| Fonctionnalité | Technique imposée | Points | Partie |
|---|---|---|---|
| Salon en direct : la salle d'un lot, son chat, la liste des présents | WebSocket | 2 | A |
| Interaction en direct : l'offre, validée par le serveur (confirmation ou refus motivé), vue par toute la salle | WebSocket | 2 | B |
| Fil d'actualités : les annonces du commissaire-priseur | SSE | 1 | C |
| Notifications, sur n'importe quelle page : « Vous avez été surenchéri », « Vous avez remporté le lot » | SSE | 2 | C |
| Publication d'actualités (admin), reçue en direct par tous | SSE | 1 | C |
| Tableau de bord (admin) : ventes en cours, prix courant, nombre d'enchérisseurs par salle | SSE | 1 | C |
| Modération (admin) : exclure un enchérisseur d'une salle, il ne peut plus y écrire | WebSocket | 1 | A |
| **Suivi de projet** en cours : lancé avec `docker compose up --build -d`, ce qui marche est montré en direct | | 2 | tous |
| **Soutenance, démo** : toutes les fonctionnalités, comptes de test, **au moins 2 navigateurs en même temps** | | 3 | tous |
| **Soutenance, choix techniques** : pour chaque fonctionnalité, ce qui passe sur SSE ou WebSocket, et pourquoi | | 2 | chacun ses parties |

**Bonus** (comptent seulement s'ils sont montrés en soutenance) :

| Bonus | Technique | Points | Partie |
|---|---|---|---|
| « En train d'écrire » dans un salon | WebSocket | 0,5 | A |
| Envoi d'images dans un salon, par la connexion WebSocket (pas d'upload HTTP à part) | WebSocket | 0,5 | A |
| Reprise après coupure : on rejoint seul ses salons et on récupère les messages manqués | WebSocket | 0,5 | B |
| Messages privés à un membre d'un salon, reçus même s'il a plusieurs onglets | WebSocket | 0,5 | le premier qui a fini |
| Site déployé en ligne, URL dans le README, SSE et WebSocket marchent une fois déployés | | 1 | C |

### ⚠️ Les 3 cas qui donnent 0/20

1. le projet n'est pas sous Docker ;
2. il ne se lance pas avec `docker compose up --build -d` ;
3. les comptes de test ne permettent pas de se connecter.

D'où la règle n°1 du groupe : **`main` doit toujours démarrer.**

### Autres contraintes du sujet

- TypeScript côté back **et** côté front.
- Salons, interactions et modération en **WebSocket** ; fil, notifications et tableau de bord en **SSE**.
- **Polling et long polling interdits.**
- Des **fixtures** pour tester vite toutes les fonctionnalités.
- Le **README** contient : prénom, NOM et classe de chacun ; toutes les étapes d'installation, y compris le `.env`
  (chaque variable expliquée, avec une valeur qui marche en local) et un `.env.example` ; comment charger les fixtures ;
  les identifiants de **2 comptes de test, un par rôle** ; l'URL du site déployé (bonus).

## 3. La stack

> Passage à **Next.js** demandé par Fouad le 1er décembre : voir [D-003](../journal/D-003-nextjs.md). La variante
> d'architecture décrite ici (option B de D-003) est celle proposée ; elle reste à confirmer dans D-003.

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

### Arborescence prévue

```
wtr-encheres/
├─ compose.yaml          app + db
├─ Dockerfile
├─ .env.example
├─ README.md             noms, installation, fixtures, comptes de test
├─ PROGRESS.md           l'avancement
├─ docs/PROJET.md        ce fichier
├─ journal/              les décisions (ADR)
├─ prisma/               schema.prisma + seed.ts (fixtures)
├─ shared/
│  └─ events.ts          le contrat : tous les événements WebSocket et SSE, typés
├─ server/               le serveur Node (lancé avec tsx)
│  ├─ index.ts           Express + socket.io + SSE, puis Next.js pour les pages
│  ├─ auth/              login, cookie, rôles, middlewares
│  ├─ rooms/             partie A : salle, chat, présents, exclusion
│  ├─ auction/           partie B : lots, offres, compte à rebours
│  └─ sse/               partie C : fil, notifications, tableau de bord
└─ app/                  Next.js (App Router) : les pages
   ├─ layout.tsx         ouvre la connexion SSE des notifications
   ├─ page.tsx           les lots
   ├─ lots/[id]/page.tsx la salle d'un lot
   ├─ admin/page.tsx     tableau de bord + publication des actus
   └─ login/page.tsx
```

### Les données (première version, à ajuster)

- **User** : id, email, passwordHash, name, role (`USER` | `ADMIN`)
- **Lot** : id, title, description, startPrice, currentPrice, durationSec, endsAt, status (`PENDING` | `OPEN` | `CLOSED`), winnerId
- **Bid** : id, lotId, userId, amount, createdAt
- **Message** : id, lotId, userId, text, image (bonus), createdAt
- **News** : id, title, body, createdAt
- **Ban** : lotId, userId (un enchérisseur exclu d'une salle)

## 4. Le contrat d'événements (`shared/events.ts`)

C'est **le** fichier qui permet de travailler à 3 en parallèle : on se met d'accord dessus au début, et socket.io
le vérifie au typage (`Server<ClientToServerEvents, ServerToClientEvents>`). **Brouillon, à valider ensemble.**

**Salles socket.io** : `lot:<id>` pour la salle d'un lot ; `user:<id>` pour tous les onglets d'un utilisateur
(sert aux messages privés et à l'exclusion, même avec plusieurs onglets ouverts).

### WebSocket : client → serveur

| Événement | Données | Réponse (ack) | Partie |
|---|---|---|---|
| `room:join` | `{ lotId }` | `{ ok, lot, members, messages }` ou `{ ok: false, reason }` | A |
| `room:leave` | `{ lotId }` | | A |
| `chat:send` | `{ lotId, text }` | `{ ok }` ou `{ ok: false, reason }` | A |
| `mod:kick` (admin) | `{ lotId, userId }` | `{ ok }` | A |
| `bid:place` | `{ lotId, amount }` | `{ ok: true }` ou `{ ok: false, reason: "TROP_BAS" \| "LOT_CLOS" \| "EXCLU" }` | B |
| `chat:typing` (bonus) | `{ lotId, typing }` | | A |
| `dm:send` (bonus) | `{ toUserId, text }` | `{ ok }` | ? |

### WebSocket : serveur → client

| Événement | Données | Qui le reçoit | Partie |
|---|---|---|---|
| `room:members` | `{ lotId, members }` | la salle | A |
| `chat:message` | `{ lotId, message }` | la salle | A |
| `room:kicked` | `{ lotId }` | l'exclu (tous ses onglets) | A |
| `bid:new` | `{ lotId, amount, bidder, endsAt }` | la salle | B |
| `lot:closed` | `{ lotId, winner, finalPrice }` | la salle | B |
| `chat:typing` (bonus) | `{ lotId, user, typing }` | la salle sauf l'auteur | A |
| `dm:message` (bonus) | `{ from, text }` | `user:<id>` du destinataire | ? |

### SSE (serveur → client uniquement)

| Flux | Événements | Qui | Partie |
|---|---|---|---|
| `GET /sse/news` | `news` `{ id, title, body, createdAt }` | tout le monde | C |
| `GET /sse/me` | `outbid` `{ lotId, title, amount }`, `won` `{ lotId, title, price }`, `lot-event` (ex. un lot de mes salles se termine) | l'utilisateur connecté | C |
| `GET /sse/admin` | `stats` `{ connectedUsers, lots: [{ id, title, status, currentPrice, endsAt, bidders }] }` | admin | C |

### HTTP classique (pas du temps réel)

`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me`, `GET /api/lots`, `POST /api/lots` (admin),
`POST /api/news` (admin, déclenche l'événement SSE `news`).

### Les points de contact entre les parties

- **C expose** `notify(userId, event, data)` : **B** l'appelle (surenchéri, lot remporté), **A** aussi (message privé).
- **C lit** les présents par salle (fonction de **A**) et les prix des lots ouverts (fonction de **B**) pour le tableau de bord.
- **Tout le monde** utilise le même middleware d'auth (socle).

## 5. Le découpage

Chacun porte **une partie de bout en bout** (serveur + page Next.js + fixtures + explication en soutenance), parce
qu'en soutenance l'enseignant peut interroger n'importe qui sur n'importe quel code. Chacun doit aussi connaître les
deux autres parties dans les grandes lignes.

| Partie | Contenu | Points | Qui |
|---|---|---|---|
| **0. Le socle** (semaine 1, ensemble) | Docker Compose (app + Postgres), Prisma + seed, login et 2 rôles, cookie lu par HTTP/SSE/socket.io, squelette Next.js + pages, README, `.env.example` | protège du 0 | tous, porteur : _à décider_ |
| **A. La salle** (WebSocket) | rejoindre la salle d'un lot, chat, liste des présents, exclusion par l'admin. Bonus : « en train d'écrire », images | 3 + 1 bonus | _à décider_ |
| **B. L'enchère** (WebSocket) | création des lots (admin), offre validée ou refusée avec motif, compte à rebours serveur + règle des 30 s, clôture et gagnant. Bonus : reprise après coupure | 2 (logique la plus dure) + 0,5 bonus | _à décider_ |
| **C. Le SSE** | fil d'actus + publication admin, notifications sur toutes les pages, tableau de bord admin. Bonus : déploiement (VPS) | 5 + 1 bonus | _à décider_ |

Le bonus « messages privés » va au premier qui a fini sa partie.

## 6. Organisation Git

- **`main` démarre toujours** avec `docker compose up --build -d`. On ne pousse jamais directement dessus.
- Une branche par fonctionnalité : `feat/a-chat`, `feat/b-offres`, `feat/c-notifications`…
- Une **pull request** par branche, **relue par un autre membre** avant le merge.
- Avant de demander une relecture : `docker compose up --build -d` marche, et la fonctionnalité marche sur 2 navigateurs.
- Chacun commite **son propre code**, avec des messages clairs : l'historique montre qui a fait quoi.
- Quand une fonctionnalité est mergée, on met à jour [`PROGRESS.md`](../PROGRESS.md) dans la même PR.

## 7. Planning

| Quand | Quoi |
|---|---|
| Kick-off (cette semaine) | valider la stack, le découpage (les noms dans le tableau du §5) et le contrat d'événements |
| Semaine 1 | le socle : Docker + Postgres + Prisma, login 2 rôles, fixtures, squelette Next.js, README |
| Semaines 2-3 | les parties A, B, C en parallèle |
| **Suivi de projet** (date donnée en cours : _à compléter_) | montrer en direct tout ce qui marche déjà (2 points) |
| Après le suivi | finir, bonus, déploiement |
| Semaine avant la soutenance | répétition : démo complète sur 2 navigateurs, chacun explique ses choix techniques |
| **Soutenance** (janvier : _à compléter_) | démo + questions sur le code |

## 8. Une fonctionnalité est « finie » quand…

- elle marche avec les comptes de test, sur **2 navigateurs ouverts en même temps** ;
- les fixtures contiennent ce qu'il faut pour la montrer tout de suite ;
- elle est mergée dans `main` et cochée dans `PROGRESS.md` ;
- son auteur sait expliquer **ce qui passe sur la connexion** (SSE ou WebSocket) **et pourquoi cette technique convient**.
