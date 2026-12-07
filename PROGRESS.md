# Avancement

> Mis à jour dans chaque pull request qui termine quelque chose. Le plan complet est dans [`docs/PROJET.md`](docs/PROJET.md).
>
> Statuts : ⬜ à faire · 🟡 en cours · ✅ fait (mergé dans `main`)

**Dernière mise à jour :** 2026-12-02

## Échéances

| Étape | Date | Points |
|---|---|---|
| Suivi de projet (en cours) | _à compléter (donnée en cours)_ | 2 |
| Soutenance | _janvier 2027, à compléter_ | 5 |

## 0. Mise en route

| Tâche | Qui | Statut |
|---|---|---|
| Dépôt GitHub créé + docs de cadrage | Fouad | ✅ |
| Joel et Aimé invités sur le dépôt | Fouad | ✅ |
| Stack choisie (D-003, D-005) | Fouad | ✅ |
| Découpage en 16 user stories (`docs/USER-STORIES.md`, D-006) | tous | ✅ |
| Contrat d'événements (`shared/events.ts`) relu et validé | tous | ⬜ |
| Bonus attribués (`docs/PROJET.md` §5) | tous | ⬜ |
| Classe de chacun dans le README | tous | ⬜ |

## 1. Le socle (protège du 0/20)

| Tâche | Qui | Statut | PR |
|---|---|---|---|
| `compose.yaml` (app + Postgres) + `Dockerfile` : `docker compose up --build -d` démarre | Fouad | ✅ | socle |
| Mode dev dans Docker avec rechargement automatique (`npm run docker:dev`) | Fouad | ✅ | socle |
| Serveur Express (API + SSE + socket.io) qui sert aussi les pages Next.js : une seule origine (D-003) | Fouad | ✅ | socle |
| Prisma : schéma (User, Lot, Bid, Message, News, Ban) + première migration, appliquée au démarrage | Fouad | ✅ | socle |
| Fixtures : 1 admin, 3 enchérisseurs, 3 lots, 2 actus, chargées au démarrage | Fouad | ✅ | socle |
| `shared/events.ts` : le contrat d'événements (brouillon) | Fouad | ✅ | socle |
| Un dossier par module, déjà branché sur le serveur (`server/auth`, `rooms`, `news`, `lots`, `auction`, `admin`, `notifications`) | Fouad | ✅ | socle |
| Tailwind + shadcn/ui, page de statut (API, socket.io, SSE) | Fouad | ✅ | socle |
| README : installation, `.env` expliqué, fixtures, comptes de test | Fouad | ✅ | socle |
| `.env.example` | Fouad | ✅ | socle |

## 2. Les user stories

Détail de chacune (front et back) : [`docs/USER-STORIES.md`](docs/USER-STORIES.md).

| US | Titre | Technique | Points du barème | Qui | Statut | PR |
|---|---|---|---|---|---|---|
| US01 | Authentification et rôles · **à faire en premier** | REST | base de tout (login 2 rôles) | Aimé | ⬜ | |
| US02 | Salons | WebSocket | salon en direct (2) | Aimé | ⬜ | |
| US03 | Présence | WebSocket | (dans le salon) | Aimé | ⬜ | |
| US04 | Chat en direct | WebSocket | (dans le salon) | Aimé | ⬜ | |
| US05 | Supervision des salons | WebSocket | | Aimé | ⬜ | |
| US06 | Fil d'actualités + publication | REST + SSE | fil (1) + publication (1) | Aimé | ⬜ | |
| US07 | Gestion des lots (admin) | REST | base des offres | Joel | ⬜ | |
| US08 | Consultation des lots | REST | | Joel | ⬜ | |
| US09 | Lancement + compte à rebours (+30 s) | REST + WebSocket | interaction en direct (2) | Joel | ⬜ | |
| US10 | Offres en direct | WebSocket | (dans l'interaction) | Joel | ⬜ | |
| US11 | Clôture | WebSocket | (dans l'interaction) | Joel | ⬜ | |
| US12 | Espace administrateur | REST | | Fouad | 🟡 code prêt, attend US01 pour la démo | #5 |
| US13 | Tableau de bord des ventes | REST | tableau de bord (1) | Fouad | 🟡 code prêt, attend US01 pour la démo | #5 |
| US14 | Tableau de bord en direct | SSE | (dans le tableau de bord) | Fouad | 🟡 code prêt, attend US01 pour la démo | #5 |
| US15 | Modération | WebSocket | modération (1) | Fouad | 🟡 code prêt, attend US01 pour la démo | #5 |
| US16 | Notifications | SSE | notifications (2) | Fouad | 🟡 code prêt, attend US01 pour la démo | #5 |

**Fonctionnalités notées faites : 0 / 10**

## 3. Bonus (3 points, à montrer en soutenance)

Pas encore attribués : suggestion dans [`docs/PROJET.md` §5](docs/PROJET.md#bonus-pas-encore-attribués).

| Bonus | Technique | Points | Qui | Statut | PR |
|---|---|---|---|---|---|
| « En train d'écrire » | WebSocket | 0,5 | | ⬜ | |
| Envoi d'images | WebSocket | 0,5 | | ⬜ | |
| Reprise après coupure | WebSocket | 0,5 | | ⬜ | |
| Messages privés (même avec plusieurs onglets) | WebSocket | 0,5 | | ⬜ | |
| Site déployé, SSE et WebSocket testés en ligne | | 1 | | ⬜ | |

## 4. Préparation de la soutenance

| Tâche | Qui | Statut |
|---|---|---|
| Démo complète répétée sur 2 navigateurs avec les comptes de test | tous | ⬜ |
| Chacun sait dire, pour ses fonctionnalités, ce qui passe sur la connexion et pourquoi | tous | ⬜ |
| Chacun sait expliquer les user stories des 2 autres dans les grandes lignes | tous | ⬜ |
| Test à froid : `git clone` + `docker compose up --build -d` sur une machine propre | | ⬜ |

## Journal

- **2026-12-01** : dépôt créé, plan (`docs/PROJET.md`) et avancement (`PROGRESS.md`) rédigés. Stack choisie : Express + socket.io + React (Vite) + PostgreSQL/Prisma. (Fouad)
- **2026-12-01** : journal des décisions (`journal/`) mis en place. D-001 (tenir le journal) et D-002 (framework front : React Router ou TanStack Router) proposées, à décider. (Fouad)
- **2026-12-01** : passage à Next.js demandé (D-003, proposée) : Next.js pour les pages, servi par Express qui garde socket.io, SSE et l'API. `docs/PROJET.md` mis à jour. (Fouad)
- **2026-12-01** : Next.js adopté (D-003, option B). Chacun peut merger sa PR (D-004). Les décisions de Fouad sont
  transcrites par l'IA à partir de ses mots (règle du journal révisée, D-001). (Fouad)
- **2026-12-01** : socle en place (D-005) : Docker (prod + dev), PostgreSQL + Prisma, fixtures, serveur Express +
  socket.io + SSE + Next.js, Tailwind + shadcn/ui, un dossier par module. Découpage de l'équipe en 16 user stories
  (D-006). Prochaine étape : US01 (Aimé). (Fouad)
- **2026-12-02** : règle n°2, la simplicité d'abord (D-007). US12-US16 codées (espace admin, tableau de bord REST +
  SSE, exclusion, notifications) et testées avec une fausse connexion ; elles marcheront pour de vrai avec la
  connexion d'Aimé (US01) et les offres de Joel (`notify`, `pushDashboard`). (Fouad)

- **2026-12-07** : maquettes frontend ajoutées à la demande d'Aimé : catalogue, détail d'un lot avec salon,
  actualités, gestion des lots et formulaire de création/modification, publication d'actualités et supervision.
  Palette citron, noir et blanc commune aux formulaires. Données d'exemple signalées ; aucune US temps réel
  supplémentaire déclarée terminée. Tableau de bord REST/SSE conservé ; diagnostic déplacé sur `/status` (D-008).
