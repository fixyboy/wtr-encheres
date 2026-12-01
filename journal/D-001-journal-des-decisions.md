# D-001 · Tenir un journal des décisions (ADR)

- **ID :** D-001
- **Date :** 2026-12-01
- **Auteurs :** Fouad HASSANEIN (rédigé avec Claude, IA)
- **Statut :** révisé
- **Commits :** 846bed2 (ce fichier, `journal/README.md`, `CLAUDE.md`)

## 1. Contexte

On est 3 (Fouad, Joel, Aimé) et une partie du code et des documents est écrite avec l'aide d'une IA (Claude Code).
En soutenance, l'enseignant note les **choix techniques** (2 points : pour chaque fonctionnalité, ce qui passe sur SSE
ou WebSocket et pourquoi) et peut poser des questions sur le code **à chaque membre**. Il faut donc pouvoir dire,
pour chaque choix : pourquoi on l'a fait, quelles autres options il y avait, et ce qui vient de l'IA ou de nous.

Des décisions ont déjà été prises le 1er décembre, **avant** ce journal : la stack (Express + socket.io + React/Vite +
PostgreSQL/Prisma), le dépôt public, le travail en branches + pull requests avec `main` protégée, et le découpage en
parties. Elles sont décrites dans [`docs/PROJET.md`](../docs/PROJET.md). Elles ne sont pas réécrites ici après coup.

## 2. Options

**A. Pas de journal** : les décisions restent dans les discussions (chat, pull requests).
- ➕ Aucun effort en plus.
- ➖ Dispersées et vite perdues. On ne distingue plus ce que l'IA a proposé de ce qu'on a choisi. Difficile de préparer
  la partie « choix techniques » de la soutenance.

**B. Une section « décisions » dans `docs/PROJET.md`**
- ➕ Tout au même endroit, rien de nouveau à apprendre.
- ➖ Le plan est réécrit au fil du projet, donc l'historique d'une décision se perd. Pas de statut par décision, pas de
  trace de ce que l'IA a proposé.

**C. Un journal ADR : un fichier par décision dans `journal/`**, avec statut, options, proposition de l'IA, décision de
l'équipe, et ce qui ferait changer d'avis.
- ➕ Chaque décision a son histoire (révisée ou abandonnée, jamais réécrite). La part de l'IA est écrite noir sur blanc.
  Sert directement de fiche de révision pour la soutenance.
- ➖ Environ 10 minutes par décision. Demande de la discipline : l'entrée doit être commitée avant ou avec le code,
  sinon le journal perd sa valeur.

**D. Une issue ou une discussion GitHub par décision**
- ➕ Commentaires et notifications intégrés.
- ➖ Hors du code : pas dans le `git clone` que l'enseignant récupère, et pas lié aux commits aussi simplement.

## 3. Ce que l'IA a proposé

L'idée et le format (option C) viennent de **Fouad**, pas de l'IA : il a donné la consigne le 1er décembre.

En la mettant en place, l'IA (Claude) a proposé en plus :
- un `journal/README.md` avec les règles, un index et un modèle à copier, pour que Joel et Aimé suivent le même format ;
- de rédiger les entrées en français, comme le reste du dépôt ;
- de **ne pas** créer d'entrées après coup pour les décisions déjà prises avant le journal (stack, dépôt public,
  branches + PR, découpage). Ces décisions-là ont été **proposées par l'IA et acceptées par Fouad** dans la discussion
  du 1er décembre ; elles restent décrites dans `docs/PROJET.md`.

Limite signalée par l'IA : un journal ne sert que s'il est tenu au fil de l'eau. S'il est rempli à la fin, il ne prouve
plus rien.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots de Fouad dans la discussion du 1er décembre (il a choisi de ne pas rédiger cette section lui-même)._

Fouad a demandé ce journal avec son format (option C) : « Set up an ADR journal in this repo […] Start with D-001:
adopting this journal. » **Option C adoptée.** Raison : pas donnée explicitement dans la discussion.

## 5. Ce qui nous ferait changer d'avis

- Des décisions arrivent dans le code sans entrée pendant plus de 2 semaines : le format est trop lourd pour nous, on le
  simplifie ou on l'abandonne.
- Le journal ralentit le socle au point de mettre en danger la démo du suivi de projet.
- L'enseignant demande un autre format de documentation.

## Notes de révision

- **2026-12-01** : Fouad ne veut pas rédiger lui-même la section 4 : « I don't want to write things, I want to move
  faster ». Règle révisée : l'IA peut remplir la section 4 **uniquement en transcrivant** une décision donnée par un
  membre de l'équipe (citation de ses mots + mention « transcrit par l'IA »), sans ajouter de raisons qu'il n'a pas
  données. L'IA ne décide toujours pas à la place de l'équipe ; sans décision donnée, la section reste vide.
