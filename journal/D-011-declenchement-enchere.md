# D-011 · Déclenchement d'une enchère

- **ID :** D-011
- **Date :** 2026-12-24
- **Auteurs :** membre de l'équipe (nom non communiqué), transcription et réalisation avec l'IA
- **Statut :** adopté
- **Commits :** aucun

## 1. Contexte

L'US09 demande au commissaire-priseur de lancer une vente, au serveur de fixer `endsAt` à partir de la durée du lot,
et au navigateur d'afficher un compte à rebours synchronisé. La story prévoit REST + WebSocket. La documentation
mentionne un `POST /api/lots/:id/start`, mais le commentaire du module lots indique que le lancement peut aussi être
fait par socket.io. Le contrat partagé ne définit pas encore d'événement de lancement.

Il faut choisir comment le commissaire-priseur déclenche la vente et comment les personnes déjà présentes dans le
salon reçoivent son échéance.

## 2. Options

- **Route REST + diffusion WebSocket** : `POST /api/lots/:id/start` vérifie le rôle admin, met le lot à `OPEN` et
  fixe `endsAt`. Le serveur diffuse ensuite un événement `lot:started` avec le résumé du lot au salon. L'autorisation
  REST existante est réutilisée, mais le contrat partagé doit être complété.
- **Événement WebSocket** : le client admin envoie `auction:start` avec un accusé de réception ; le serveur vérifie
  le rôle, démarre le lot et diffuse son échéance. Le contrat partagé doit aussi être complété et la permission admin
  doit être vérifiée dans le handler socket.

## 3. Ce que l'IA a proposé

Je recommande la route REST pour l'action admin, puisqu'elle réutilise `requireAdmin` et correspond à l'endpoint de
lancement déjà mentionné dans la documentation. Pour synchroniser les visiteurs déjà dans le salon, le serveur
diffuserait ensuite un nouvel événement `lot:started` contenant le `LotSummary` actualisé.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots du membre de l'équipe (24 décembre 2026)._

« rest »

Raison : pas donnée.

## 5. Ce qui nous ferait changer d'avis

Un choix explicite de l'équipe de gérer toutes les commandes du commissaire-priseur sur socket.io, ou une contrainte
de démonstration montrant que le déclenchement doit fonctionner sans requête HTTP, justifierait l'option WebSocket.

## Notes de révision

_(Ajoutées à la fin, datées, quand la décision est révisée ou abandonnée. On ne modifie pas le texte au-dessus.)_
