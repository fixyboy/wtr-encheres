# D-007 · La simplicité d'abord

- **ID :** D-007
- **Date :** 2026-12-02
- **Auteurs :** Fouad HASSANEIN (rédigé avec Claude, IA)
- **Statut :** adopté
- **Commits :** le commit « docs: règle de simplicité (D-007) » qui ajoute ce fichier

## 1. Contexte

Le socle (D-005) utilise déjà beaucoup d'outils (Next.js, Prisma, shadcn/ui). La note dépend d'abord d'une démo qui
marche sur 2 navigateurs, puis de notre capacité à expliquer chaque fonctionnalité en soutenance : l'enseignant peut
interroger n'importe qui sur n'importe quelle partie. Plus le code est long ou « malin », plus il est difficile à
défendre.

## 2. Options

**A. Code « complet »** : gestion fine des erreurs, composants réutilisables, interface soignée.
- ➕ Plus joli, plus robuste.
- ➖ Plus long à écrire et à expliquer ; risque de ne pas finir.

**B. Code minimal** : seulement ce que demande la user story, avec les outils vus en cours (routes Express, salles,
accusés de réception et middlewares socket.io, SSE avec `EventSource`).
- ➕ Chacun peut expliquer son code ligne par ligne ; on finit à temps.
- ➖ Interface simple (`confirm()`, `alert()`, listes basiques).

## 3. Ce que l'IA a proposé

L'IA (Claude) n'a pas proposé cette règle : c'est Fouad qui l'a demandée. Avant, l'IA avait monté un socle assez
complet (D-005). Elle a ensuite rédigé la règle dans `CLAUDE.md` et `docs/PROJET.md` §2.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots de Fouad (2 décembre 2026)._

Option B. Fouad : « make sure simplicity is the main thing », « we need a simple app », « the core of the project is to
have something working », et pour sa partie : « do my part in the simplest way so we can defend it ».

Raison : pouvoir défendre le projet en soutenance (ses mots ci-dessus).

## 5. Ce qui nous ferait changer d'avis

Toutes les fonctionnalités notées marchent bien avant la soutenance et il reste du temps : on peut alors soigner
l'interface ou faire les bonus.
