# D-002 · Le framework front

- **ID :** D-002
- **Date :** 2026-12-01
- **Auteurs :** Fouad HASSANEIN (rédigé avec Claude, IA)
- **Statut :** abandonné
- **Commits :** aucun pour l'instant (le front n'est pas encore créé)

## 1. Contexte

Le sujet laisse le framework front libre, à condition d'être en TypeScript. Le plan du 1er décembre
([`docs/PROJET.md`](../docs/PROJET.md)) dit « React + Vite », sans préciser le routing ni la récupération des données.

Fouad a un cours sur TanStack (Router et Start) et y voit une occasion d'apprendre.

Les contraintes qui comptent :
- les notifications SSE doivent arriver **quelle que soit la page** : une seule connexion SSE doit rester ouverte ;
- socket.io et les flux SSE sont servis par Express, et tout tourne sous Docker ;
- les 3 membres écrivent des pages React, et chacun peut être interrogé sur tout le code ;
- la date du suivi de projet n'est pas connue : le socle doit être prêt vite.

Le 1er décembre, après la comparaison ci-dessous, Fouad a répondu « let's stick to the simpler option please! ».
Il reste à préciser si « la plus simple » est l'option A ou l'option B, et à écrire la décision (section 4).

## 2. Options

**A. React + Vite + React Router, données chargées avec `fetch`**
- ➕ Le plus connu : le moins de nouveaux concepts pour les 3, le plus d'exemples en ligne. Socle le plus rapide.
- ➖ États de chargement et d'erreur gérés à la main dans chaque page. Routes non typées. Quand un événement temps réel
  arrive, chaque composant met à jour son propre état. Rien de nouveau appris côté front.

**B. React + Vite + TanStack Router + TanStack Query** (application monopage, Express reste le serveur)
- ➕ Routes déclarées par fichiers et typées, loaders, états d'attente. La moitié « routing + chargement des données »
  du cours s'applique telle quelle (environ 1 h 25 de vidéos). Query garde une copie des données que les événements
  socket.io et SSE mettent à jour (`queryClient.setQueryData`) : un `bid:new` change le prix partout où il est affiché.
  L'architecture du plan ne change pas.
- ➖ Nouveaux concepts pour Joel et Aimé (routes par fichiers, arbre de routes généré, loaders, clés de requête).
  Un peu plus de mise en place dans le socle. Risque de se battre avec l'outil avant le suivi de projet.

**C. TanStack Start (framework complet, avec son propre serveur et du rendu côté serveur)**
- ➕ Utilise tout le cours (fonctions serveur, routes serveur, middlewares).
- ➖ Remplace ou double Express. socket.io ne s'y branche pas de la manière habituelle : probablement un deuxième
  serveur, donc deux adresses (cookies de connexion, CORS) et plus de Docker. Le rendu côté serveur complique
  `EventSource` et socket.io (navigateur uniquement). Plus lourd à expliquer en soutenance.

## 3. Ce que l'IA a proposé

- Dans le plan initial (1er décembre), l'IA (Claude) a proposé **React + Vite** sans préciser de routeur, c'est-à-dire
  une version de l'option A.
- Quand Fouad a parlé de TanStack, l'IA a recommandé **l'option B** (Router + Query dans l'application monopage, Express
  inchangé) et déconseillé l'option C pour les raisons listées plus haut. Elle a signalé que le coût d'apprentissage
  pour Joel et Aimé devait être validé ensemble.
- Honnêtement : l'affirmation « socket.io ne se branche pas de la manière habituelle sur Start » n'a pas été vérifiée
  dans la documentation de TanStack Start.
- Plus tard le 1er décembre, quand Fouad a demandé « l'option la plus simple » puis la recommandation de l'IA, l'IA a
  **changé sa recommandation pour l'option A** (React Router + `fetch`), avec TanStack Query ajouté plus tard
  **seulement** si le code de chargement et de mise à jour devient répétitif. Raisons : React Router est le routeur React
  le plus répandu, donc le moins à apprendre pour les 3 ; le socle doit être prêt vite (date du suivi inconnue) ; les
  autres projets notés de décembre et janvier laissent peu de temps pour apprendre un nouvel outil. La note du projet
  vient du temps réel (SSE, WebSocket), pas du routeur. TanStack reste une piste d'apprentissage pour après le projet.

## 4. Ce qu'on a décidé et pourquoi

_À écrire par l'équipe, pas par l'IA._

## 5. Ce qui nous ferait changer d'avis

_À compléter avec la décision. Pistes :_
- si A : le code de chargement des données et des mises à jour temps réel devient répétitif ou bogué d'une page à
  l'autre → ajouter TanStack Query seul ;
- si B : à la fin de la semaine du socle, la mise en place du routeur bloque encore quelqu'un → revenir à A ;
- dans les deux cas : un besoin réel de rendu côté serveur (aucun dans le sujet pour l'instant).

## Notes de révision

- **2026-12-01** : [D-003](D-003-nextjs.md) propose de passer à Next.js. Si D-003 est adoptée, le routing devient
  celui de Next.js (App Router) et cette entrée passe à « abandonné ».
- **2026-12-01** : abandonnée. Fouad avait répondu « let's stick to the simpler option please! » sans préciser
  A ou B, puis a choisi Next.js ([D-003](D-003-nextjs.md), adoptée) : le routing est celui de Next.js (App Router).
