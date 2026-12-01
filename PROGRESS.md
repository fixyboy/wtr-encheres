# Avancement

> Mis à jour dans chaque pull request qui termine quelque chose. Le plan complet est dans [`docs/PROJET.md`](docs/PROJET.md).
>
> Statuts : ⬜ à faire · 🟡 en cours · ✅ fait (mergé dans `main`)

**Dernière mise à jour :** 2026-12-01

## Échéances

| Étape | Date | Points |
|---|---|---|
| Suivi de projet (en cours) | _à compléter (donnée en cours)_ | 2 |
| Soutenance | _janvier 2027, à compléter_ | 5 |

## 0. Mise en route

| Tâche | Qui | Statut |
|---|---|---|
| Dépôt GitHub créé + docs de cadrage | Fouad | ✅ |
| Joel et Aimé invités sur le dépôt | Fouad | ⬜ |
| Kick-off : stack, découpage et contrat d'événements validés | tous | ⬜ |
| Noms mis dans le tableau du découpage (`docs/PROJET.md` §5) | tous | ⬜ |
| Journal des décisions en place ; D-001 révisée, D-002 abandonnée, D-003 (Next.js) et D-004 (tout le monde merge) adoptées | Fouad | ✅ |

## 1. Le socle (protège du 0/20)

| Tâche | Qui | Statut | PR |
|---|---|---|---|
| `compose.yaml` (app + Postgres) + `Dockerfile` : `docker compose up --build -d` démarre | | ⬜ | |
| Serveur Express (socket.io + SSE + API) qui sert aussi les pages Next.js : une seule origine (D-003) | | ⬜ | |
| Prisma : schéma (User, Lot, Bid, Message, News, Ban) + migration | | ⬜ | |
| Fixtures (seed) : 1 admin, 3 enchérisseurs, des lots ouverts et à venir, quelques actus | | ⬜ | |
| Login / logout, rôles `USER` et `ADMIN`, cookie httpOnly | | ⬜ | |
| Le même cookie lu par les routes HTTP, les flux SSE et socket.io | | ⬜ | |
| `shared/events.ts` : le contrat d'événements | | ⬜ | |
| README : noms + classe, installation, `.env` expliqué, fixtures, 2 comptes de test | | ⬜ | |
| `.env.example` | | ⬜ | |

## 2. Fonctionnalités notées (10 points)

| # | Fonctionnalité | Technique | Points | Partie | Qui | Statut | PR |
|---|---|---|---|---|---|---|---|
| A1 | Salle d'un lot : rejoindre, chat, liste des présents | WebSocket | 2 | A | | ⬜ | |
| A2 | Modération : l'admin exclut un enchérisseur, il ne peut plus écrire | WebSocket | 1 | A | | ⬜ | |
| B1 | Création des lots (admin) : prix de départ + durée | HTTP | (base de B2) | B | | ⬜ | |
| B2 | Offre : validée ou refusée avec motif, toute la salle voit le résultat | WebSocket | 2 | B | | ⬜ | |
| B3 | Compte à rebours serveur, +30 s si offre dans les 30 dernières s, clôture + gagnant | WebSocket | (dans B2) | B | | ⬜ | |
| C1 | Fil d'actualités | SSE | 1 | C | | ⬜ | |
| C2 | Publication d'actualités (admin) | SSE | 1 | C | | ⬜ | |
| C3 | Notifications sur toutes les pages : surenchéri, lot remporté | SSE | 2 | C | | ⬜ | |
| C4 | Tableau de bord admin : ventes en cours, prix, enchérisseurs par salle | SSE | 1 | C | | ⬜ | |

**Total fait : 0 / 10**

## 3. Bonus (3 points, à montrer en soutenance)

| Bonus | Technique | Points | Partie | Qui | Statut | PR |
|---|---|---|---|---|---|---|
| « En train d'écrire » | WebSocket | 0,5 | A | | ⬜ | |
| Envoi d'images | WebSocket | 0,5 | A | | ⬜ | |
| Reprise après coupure | WebSocket | 0,5 | B | | ⬜ | |
| Messages privés (même avec plusieurs onglets) | WebSocket | 0,5 | ? | | ⬜ | |
| Site déployé, SSE et WebSocket testés en ligne | | 1 | C | | ⬜ | |

## 4. Préparation de la soutenance

| Tâche | Qui | Statut |
|---|---|---|
| Démo complète répétée sur 2 navigateurs avec les comptes de test | tous | ⬜ |
| Chacun sait dire, pour ses fonctionnalités, ce qui passe sur la connexion et pourquoi | tous | ⬜ |
| Chacun sait expliquer les 2 autres parties dans les grandes lignes | tous | ⬜ |
| Test à froid : `git clone` + `docker compose up --build -d` sur une machine propre | | ⬜ |

## Journal

- **2026-12-01** : dépôt créé, plan (`docs/PROJET.md`) et avancement (`PROGRESS.md`) rédigés. Stack choisie : Express + socket.io + React (Vite) + PostgreSQL/Prisma. (Fouad)
- **2026-12-01** : journal des décisions (`journal/`) mis en place. D-001 (tenir le journal) et D-002 (framework front : React Router ou TanStack Router) proposées, à décider. (Fouad)
- **2026-12-01** : passage à Next.js demandé (D-003, proposée) : Next.js pour les pages, servi par Express qui garde socket.io, SSE et l'API. `docs/PROJET.md` mis à jour. (Fouad)
- **2026-12-01** : Next.js adopté (D-003, option B). Chacun peut merger sa PR (D-004). Les décisions de Fouad sont
  transcrites par l'IA à partir de ses mots (règle du journal révisée, D-001). (Fouad)
