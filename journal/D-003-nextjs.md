# D-003 · Passer à Next.js

- **ID :** D-003
- **Date :** 2026-12-01
- **Auteurs :** Fouad HASSANEIN (rédigé avec Claude, IA)
- **Statut :** adopté
- **Commits :** 8690169 (ce fichier + `docs/PROJET.md`, pas encore de code)

## 1. Contexte

Le plan du 1er décembre ([`docs/PROJET.md`](../docs/PROJET.md)) prévoyait Express + socket.io + SSE pour le serveur, et
React + Vite (application monopage) pour le front, avec le routeur encore en discussion ([D-002](D-002-framework-front.md)).
Le sujet laisse les frameworks libres, à condition d'être en TypeScript.

Le 1er décembre, Fouad a demandé « can we use next js instead? », puis « switch to Next.js and push please ».
Fouad a déjà utilisé Next.js sur un autre projet.

Les contraintes qui comptent :
- socket.io a besoin d'un **serveur Node qui tourne en continu** et dont il peut utiliser le serveur HTTP ;
- les flux SSE sont des connexions longues, et les notifications doivent arriver **quelle que soit la page** ;
- une offre reçue par socket.io doit pouvoir déclencher une notification SSE : les deux doivent partager le même état
  (qui est connecté, à quels flux) ;
- tout se lance avec `docker compose up --build -d` ;
- en soutenance, chacun doit pouvoir expliquer ce qui passe sur chaque connexion et pourquoi.

## 2. Options

**A. Garder le plan : Express + socket.io + SSE, et React + Vite pour le front**
- ➕ Deux moitiés bien séparées, le code du cours tel quel, le moins de choses à apprendre.
- ➖ On n'utilise pas Next.js : pas de rendu côté serveur, pas de routing par dossiers, et pas de pratique sur un
  framework très demandé.

**B. Next.js avec Express en « custom server »** : Express garde `/api`, socket.io et `/sse` (le code du cours) et
confie toutes les autres requêtes à Next.js, qui rend les pages.
- ➕ Next.js pour les pages (App Router, routing par dossiers, layout racine qui reste monté : la connexion SSE des
  notifications reste ouverte d'une page à l'autre). Le code temps réel ne change pas par rapport au plan. Un seul
  processus, une seule adresse (pas de CORS, le cookie de connexion passe partout), un seul service Docker + la base.
- ➖ Le custom server est le mode « porte de sortie » de Next.js : il fait perdre certaines optimisations et n'est pas
  hébergeable sur Vercel (de mémoire, non vérifié dans la documentation). Deux mondes à expliquer (Express et Next.js).
  Composants serveur et composants client : tout ce qui ouvre `EventSource` ou socket.io doit être un composant client
  (`"use client"`). En dev, le serveur redémarre à chaque modification côté serveur.

**C. Next.js « natif »** : l'API et les flux SSE en Route Handlers de Next.js, et un custom server uniquement pour
brancher socket.io.
- ➕ Plus « Next.js », moins d'Express.
- ➖ Next.js compile les Route Handlers séparément du custom server : l'état partagé (clients SSE connectés, salles
  socket.io) risque d'exister en deux exemplaires, ce qui oblige à des astuces (`globalThis`) pour qu'une offre déclenche
  une notification. Plus dur à expliquer et à déboguer (risque non vérifié dans la documentation).

**D. Next.js pour le front et un serveur Express + socket.io séparé** (2 services)
- ➕ Chaque partie reste standard et bien séparée.
- ➖ Deux adresses : CORS, cookies à envoyer avec `credentials`, deux services Docker, deux déploiements pour le bonus.

## 3. Ce que l'IA a proposé

- Dans le plan initial (1er décembre), l'IA (Claude) a proposé l'option **A**.
- Quand Fouad a parlé de Next.js, l'IA allait recommander de **garder A**, sauf si Joel et Aimé connaissent mieux
  Next.js que React + Vite. Ses raisons : la note vient du temps réel, qui tourne dans le navigateur, donc le rendu côté
  serveur de Next.js ne rapporte pas de points ; et socket.io impose de toute façon un serveur Node à côté de Next.js.
  Fouad a choisi Next.js avant que cette recommandation soit donnée.
- Pour passer à Next.js, l'IA propose **l'option B** : c'est la variante qui change le moins le code temps réel prévu et
  qui garde une seule adresse. `docs/PROJET.md` est mis à jour avec cette variante.
- Honnêtement : les limites du custom server (optimisations perdues, Vercel) et le risque d'état en deux exemplaires de
  l'option C viennent des connaissances de l'IA et **n'ont pas été vérifiés dans la documentation** de Next.js et de
  socket.io avant ce commit. À vérifier en écrivant le socle.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots de Fouad dans la discussion du 1er décembre (il a choisi de ne pas rédiger cette section lui-même)._

Fouad a choisi Next.js : « can we use next js instead? », puis « switch to Next.js and push please ». Après la
description de l'option B par l'IA, il a répondu « amazing » et a demandé comment avancer : **option B retenue**
(Next.js pour les pages, servi par Express qui garde socket.io, les flux SSE et l'API).

Raison : pas donnée dans la discussion.

## 5. Ce qui nous ferait changer d'avis

_À compléter avec la décision. Pistes :_
- le custom server ne marche pas avec la version de Next.js choisie, ou casse le build Docker → option D ;
- avant le suivi de projet, l'équipe passe plus de temps sur Next.js que sur le temps réel → revenir à A ;
- Joel ou Aimé ne connaissent pas React → A reste plus simple pour eux.

## Notes de révision

_(Aucune pour l'instant.)_
