# D-012 · Chargement de l'historique des offres

- **ID :** D-012
- **Date :** 2026-12-24
- **Auteurs :** IA, proposition à discuter avec l'équipe
- **Statut :** adopté
- **Commits :** aucun

## 1. Contexte

L'US10 demande d'afficher l'historique des offres. Le contrat existant diffuse `bid:new` en WebSocket, ce qui
actualise l'historique après l'arrivée sur la page, mais ne transmet pas les offres déjà enregistrées. Il faut
choisir comment charger cet état initial sans coupler l'enchère au salon de discussion.

## 2. Options

- **Compléter `GET /api/lots/:id` avec l'historique** : la page charge le lot et ses offres avec sa requête existante,
  puis écoute `bid:new` pour les nouvelles offres. Cela garde le chargement initial dans l'API déjà utilisée, mais
  ajoute les offres à sa réponse.
- **Ajouter l'historique à l'accusé de réception de `room:join`** : un seul appel socket charge messages, membres et
  offres. Cela évite une requête supplémentaire, mais lie l'affichage des offres à l'adhésion au salon et modifie un
  contrat partagé utilisé par US02-US05.

## 3. Ce que l'IA a proposé

Je recommande de compléter la réponse de `GET /api/lots/:id` avec les offres et d'utiliser `bid:new` pour les
actualisations. La page charge déjà le détail du lot par REST ; cela évite de modifier le contrat partagé du salon.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots du membre de l'équipe (24 décembre 2026)._

« api_lot_detail »

Raison : pas donnée.

## 5. Ce qui nous ferait changer d'avis

Si l'équipe veut que l'historique soit disponible uniquement après avoir rejoint le salon, ou veut que le salon
fournisse toutes ses données initiales par un unique événement WebSocket, l'option `room:join` conviendrait mieux.

## Notes de révision

_(Ajoutées à la fin, datées, quand la décision est révisée ou abandonnée. On ne modifie pas le texte au-dessus.)_
