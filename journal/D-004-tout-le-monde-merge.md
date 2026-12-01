# D-004 · Tout le monde peut merger

- **ID :** D-004
- **Date :** 2026-12-01
- **Auteurs :** Fouad HASSANEIN (rédigé avec Claude, IA)
- **Statut :** adopté
- **Commits :** le commit qui ajoute ce fichier. Le réglage lui-même est fait dans GitHub (protection de `main`), pas dans un commit.

## 1. Contexte

Depuis le 1er décembre, `main` est protégée : pull request obligatoire **et 1 approbation** d'un autre membre. Tant que
Joel et Aimé ne sont pas dans le dépôt, seul Fouad peut merger, en passant outre la règle (droit du propriétaire).
Le 1er décembre, Fouad a demandé : « I want the ability for everyone to merge please », et veut avancer plus vite.

Le risque à garder en tête : si `main` ne démarre plus avec `docker compose up --build -d`, le projet prend 0/20.

## 2. Options

**A. Garder 1 approbation obligatoire**
- ➕ Chaque PR est relue par quelqu'un d'autre.
- ➖ Bloque dès que les deux autres sont occupés. Aujourd'hui, seul le propriétaire peut passer outre.

**B. Pull request obligatoire, 0 approbation** : chacun merge sa propre PR.
- ➕ Rapide. `main` ne reçoit toujours rien en direct, l'historique des PR montre qui a fait quoi, et les force push
  restent interdits.
- ➖ Personne n'est obligé de relire : une PR peut casser le démarrage Docker de `main`.

**C. Aucune protection**
- ➕ Le plus rapide.
- ➖ Pushs directs et force push possibles sur `main` : on peut casser ou effacer l'historique sans le voir.

## 3. Ce que l'IA a proposé

L'IA (Claude) a proposé et appliqué **l'option B** : elle donne à chacun le droit de merger, tout en gardant les PR
(trace de qui a fait quoi, endroit pour commenter) et l'interdiction des force push. Elle conseille de vérifier
`docker compose up --build -d` avant chaque merge, et plus tard d'ajouter une vérification automatique (GitHub Actions
qui construit l'image Docker) pour remplacer la relecture obligatoire.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots de Fouad dans la discussion du 1er décembre._

Fouad : « I want the ability for everyone to merge please », avec l'envie d'« avancer plus vite ». Il n'a pas choisi
entre B et C : c'est l'IA qui a appliqué B (PR obligatoire, 0 approbation, force push interdit).

## 5. Ce qui nous ferait changer d'avis

- Un merge casse le démarrage de `main` (`docker compose up --build -d`) → ajouter une vérification automatique, ou
  revenir à 1 approbation, au moins avant le suivi de projet et la soutenance.
- Des PR sont mergées sans que personne d'autre ne sache ce qu'elles contiennent, alors que l'enseignant peut interroger
  chacun sur tout le code → remettre une relecture obligatoire.

## Notes de révision

_(Aucune pour l'instant.)_
