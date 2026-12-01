# Les user stories et qui les fait

Le découpage décidé par l'équipe le 1er décembre 2026 ([D-006](../journal/D-006-decoupage-equipe.md)). Chaque user
story est recopiée telle que chacun l'a envoyée sur Discord : ce qu'on voit (front) et ce que fait le serveur (back).

Où coder, les événements et les routes : [`docs/PROJET.md`](PROJET.md) §4 et §5. L'avancement : [`PROGRESS.md`](../PROGRESS.md).

## Vue d'ensemble

| US | Titre | Technique | Qui | Dossier serveur |
|---|---|---|---|---|
| US01 | Authentification et gestion des rôles | REST | Aimé | `server/auth/` |
| US02 | Gestion des salons | WebSocket | Aimé | `server/rooms/` |
| US03 | Gestion de la présence | WebSocket | Aimé | `server/rooms/` |
| US04 | Chat en direct | WebSocket | Aimé | `server/rooms/` |
| US05 | Supervision des salons | WebSocket | Aimé | `server/rooms/` |
| US06 | Fil d'actualités | REST + SSE | Aimé | `server/news/` |
| US07 | Gestion des lots | REST | Joel | `server/lots/` |
| US08 | Consultation des lots | REST | Joel | `server/lots/` |
| US09 | Lancement des enchères et compte à rebours | REST + WebSocket | Joel | `server/auction/` |
| US10 | Gestion des offres en direct | WebSocket | Joel | `server/auction/` |
| US11 | Clôture des enchères | WebSocket | Joel | `server/auction/` |
| US12 | Espace administrateur | REST | Fouad | `server/admin/` |
| US13 | Tableau de bord des ventes | REST | Fouad | `server/admin/` |
| US14 | Actualisation du tableau de bord en temps réel | SSE | Fouad | `server/admin/` |
| US15 | Modération des enchérisseurs | WebSocket | Fouad | `server/admin/` |
| US16 | Notifications en temps réel | SSE | Fouad | `server/notifications/` |

## Dans quel ordre

1. **US01 (Aimé) d'abord** : presque tout en dépend (les rôles pour l'espace admin, les salons authentifiés, les
   notifications personnelles). En attendant, chacun avance avec les comptes de test du README.
2. **US07-US08 (Joel)** ensuite : les salons (US02) et le tableau de bord (US13) ont besoin des lots.
3. Puis chacun en parallèle. Les points de contact entre modules sont listés dans [`PROJET.md` §4](PROJET.md#les-points-de-contact-entre-les-modules).

## Aimé

### US01 · Authentification et gestion des rôles (REST)

- **Front :** pages d'inscription et de connexion, gestion de la session, déconnexion, redirection selon le rôle.
- **Back :** modèle utilisateur, API d'authentification, mots de passe sécurisés, permissions `USER` et `ADMIN`.

### US02 · Gestion des salons (WebSocket)

- **Front :** interface du salon, rejoindre et quitter un salon.
- **Back :** authentifier les connexions WebSocket, associer les salons aux lots, contrôler l'accès.

### US03 · Gestion de la présence (WebSocket)

- **Front :** liste et nombre d'enchérisseurs connectés, en temps réel.
- **Back :** suivre les connexions et déconnexions, tenir la liste des participants, diffuser les changements.

### US04 · Chat en direct (WebSocket)

- **Front :** interface de chat, formulaire d'envoi, messages avec auteur et heure.
- **Back :** recevoir, valider, enregistrer et diffuser les messages.

### US05 · Supervision des salons (WebSocket)

- **Front :** le commissaire-priseur sélectionne un salon et voit ses participants en direct.
- **Back :** autoriser la supervision par l'admin, lui transmettre les événements de présence.

### US06 · Fil d'actualités (REST + SSE)

- **Front :** formulaire de publication côté admin, fil côté enchérisseur.
- **Back :** modèle Annonce (`News`), API de publication et de consultation, diffusion en temps réel.

## Joel

### US07 · Gestion des lots (REST)

- **Front :** créer, modifier et supprimer des lots (nom, description, image, prix de départ, durée).
- **Back :** modèle Lot, CRUD, validation des données, statuts.

### US08 · Consultation des lots (REST)

- **Front :** liste des lots, détails, bouton pour rejoindre le salon.
- **Back :** API qui renvoie les lots, leurs prix et leurs statuts.

### US09 · Lancement des enchères et compte à rebours (REST + WebSocket)

- **Front :** bouton de lancement, chronomètre synchronisé sur le serveur.
- **Back :** initialiser la vente, fixer l'échéance, ajouter 30 s si une offre valide arrive dans les 30 dernières
  secondes.

### US10 · Gestion des offres en direct (WebSocket)

- **Front :** formulaire d'offre, prix courant, historique, confirmation ou refus.
- **Back :** valider les offres, gérer les offres simultanées, refuser les offres insuffisantes ou tardives,
  enregistrer, diffuser.

### US11 · Clôture des enchères (WebSocket)

- **Front :** afficher le gagnant, le prix final et le statut, désactiver le formulaire d'offre.
- **Back :** clôture automatique, désigner le gagnant, enregistrer le résultat, bloquer les offres.

## Fouad

### US12 · Espace administrateur (REST)

- **Front :** layout admin, menu, pages réservées.
- **Back :** protéger les ressources avec les permissions du module d'authentification (US01).

### US13 · Tableau de bord des ventes (REST)

- **Front :** ventes en cours, prix, statuts, nombre de participants.
- **Back :** API des données initiales des ventes et des salons.

### US14 · Actualisation du tableau de bord en temps réel (SSE)

- **Front :** se connecter au flux SSE, mise à jour sans rechargement.
- **Back :** diffuser les changements de prix, de statut et de participants à partir des événements des autres modules.

### US15 · Modération des enchérisseurs (WebSocket)

- **Front :** bouton d'exclusion avec confirmation ; l'exclu voit un message et il est redirigé.
- **Back :** vérifier les permissions, exclure, diffuser l'exclusion, bloquer les interactions et le retour dans le salon.

### US16 · Notifications en temps réel (SSE)

- **Front :** interface de notifications : « Vous avez été surenchéri », « Vous avez remporté le lot ».
- **Back :** exploiter les événements du moteur d'enchères (Joel), trouver les destinataires, envoyer des notifications
  SSE personnalisées.

## Ce qui n'est dans aucune user story

- **Les bonus** (3 points) : « en train d'écrire », images dans le chat, reprise après coupure, messages privés, site
  déployé. Suggestion d'attribution dans [`PROJET.md` §5](PROJET.md#bonus-pas-encore-attribués), à valider ensemble.
- **Le socle** (Docker, base de données, fixtures, serveur, contrat d'événements, README) : fait par Fouad le
  1er décembre ([D-005](../journal/D-005-socle-technique.md)).
