# D-005 · Le socle technique : style, Docker et outils

- **ID :** D-005
- **Date :** 2026-12-01
- **Auteurs :** Fouad HASSANEIN (rédigé avec Claude, IA)
- **Statut :** adopté (deux choix décidés par Fouad ; les autres faits par l'IA, voir §4)
- **Commits :** le commit « socle » qui ajoute ce fichier (même PR que le code du socle)

## 1. Contexte

La stack est choisie (D-003 : Next.js servi par Express, socket.io, SSE, PostgreSQL + Prisma, Docker Compose). Le
1er décembre, Joel et Aimé sont invités et Fouad demande : « setup the architecture of the project in a clean way
please, just the setup and project setup », pour que chacun puisse commencer ses user stories (D-006).

Contraintes du sujet : `docker compose up --build -d` doit démarrer le projet (sinon 0/20) ; README avec installation,
`.env` expliqué, fixtures et comptes de test. Trois ordinateurs différents dans l'équipe.

## 2. Options

### Le style des pages

**A. Tailwind + shadcn/ui** : classes Tailwind et composants tout faits (boutons, cartes, formulaires, tableaux,
fenêtres) copiés dans le dépôt.
- ➕ Une interface propre très vite : le temps va aux parties temps réel, celles qui sont notées.
- ➖ Deux outils à découvrir pour ceux qui ne les connaissent pas.

**B. Tailwind seul** : chaque composant fait à la main.
- ➕ Moins à installer. ➖ Plus d'interface à écrire.

**C. CSS Modules** : un fichier CSS classique par composant.
- ➕ Rien de nouveau à apprendre. ➖ Le plus lent pour un résultat propre.

### Comment on lance le projet pendant qu'on code

**A. La base dans Docker, l'application avec npm** (`docker compose up -d db` puis `npm run dev`).
- ➕ Rechargement instantané, moins de soucis Docker.
- ➖ Ce qu'on teste en codant n'est pas exactement ce qui tourne en soutenance ; il faut penser à tester le build
  Docker complet avant chaque merge.

**B. Tout dans Docker**, y compris l'application en mode dev.
- ➕ Même environnement que la soutenance sur les trois ordinateurs ; il suffit d'avoir Docker.
- ➖ Rechargements un peu plus lents, plus de réglages Docker.

## 3. Ce que l'IA a proposé

L'IA (Claude) a posé les deux questions ci-dessus avec une recommandation :

- **Style : A (Tailwind + shadcn/ui)**, recommandé.
- **Lancement : A (la base dans Docker, l'application avec npm)**, recommandé, pour la vitesse de rechargement.
  Fouad a choisi **B**.

L'IA a ensuite fait seule, sans les soumettre à l'équipe, les choix suivants :

- **Docker** : une seule image avec deux cibles (`dev` et `prod`) ; au démarrage, le conteneur applique les migrations
  et charge les fixtures (`docker/entrypoint.sh`), pour que `docker compose up --build -d` suffise ; le mode dev
  utilise Compose Watch (fichiers copiés dans le conteneur à chaque enregistrement) ; Postgres sur le port 5433 de la
  machine pour ne pas gêner un Postgres déjà installé.
- **Versions** : Node 26, Next.js 16, Express 5, socket.io 4.8, Prisma 7 (avec l'adaptateur `pg`), PostgreSQL 17,
  TypeScript 6 (strict), Tailwind 4, shadcn/ui (style « nova », composants Base UI).
- **Serveur lancé avec `tsx`** en dev comme en production, sans étape de compilation du serveur.
- **Fixtures idempotentes** : relancer le script ne crée pas de doublons ; mots de passe hachés avec bcrypt.
- **Une page de statut provisoire** qui vérifie l'API, socket.io et SSE.
- **Un dossier par module et par personne** dans `server/` (décrit dans D-006).

Ce qui n'a pas été vérifié par l'IA au moment d'écrire : le rechargement des pages en mode dev dans Docker sur
d'autres ordinateurs que celui de Fouad, et les pages dans un vrai navigateur (seuls les échanges HTTP, socket.io et SSE
ont été testés en ligne de commande).

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots de Fouad (1er décembre)._

- Style : Fouad a choisi « Tailwind + shadcn/ui ». Raison : pas donnée.
- Lancement : Fouad a choisi « Everything in Docker » (option B), contre la recommandation de l'IA. Raison : pas donnée.
- Les autres choix du §3 ont été faits par l'IA à la demande de Fouad (« setup the architecture… in a clean way ») ;
  l'équipe ne les a pas encore discutés.

## 5. Ce qui nous ferait changer d'avis

- Le mode dev dans Docker est trop lent ou casse sur l'ordinateur de quelqu'un → lancer l'application avec npm et
  seulement la base dans Docker (option A), en testant `docker compose up --build -d` avant chaque merge.
- shadcn/ui gêne plus qu'il n'aide (composants difficiles à adapter) → garder Tailwind seul pour les nouveaux écrans.
- Le démarrage en production avec `tsx` pose problème (lenteur, mémoire) → compiler le serveur avant de le lancer.

## Notes de révision

_(Aucune pour l'instant.)_
