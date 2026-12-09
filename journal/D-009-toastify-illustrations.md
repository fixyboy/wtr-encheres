# D-009 · Notifications et illustrations des formulaires

- **ID :** D-009
- **Date :** 2026-12-07
- **Auteurs :** Aimé (demande), transcription avec l'IA
- **Statut :** adopté
- **Commits :** non commité

## 1. Contexte
La bibliothèque Sonner est remplacée sur demande par React Toastify. Les formulaires conservent une carte centrée, des petits arrondis et la palette citron, blanc et noir.

## 2. Options
- Conserver Sonner : aucune migration, ne répond pas à la demande.
- React Toastify avec un conteneur commun : réglages identiques pour tous les messages.

## 3. Ce que l'IA a proposé
Un conteneur client commun avec Zoom, des illustrations décoratives locales dans les deux cartes et un bouton pour afficher le mot de passe.

## 4. Ce qu'on a décidé et pourquoi
_Transcrit par l'IA à partir des mots d'Aimé (7 décembre 2026)._

« utilise react toastify, ca doit etre coloré ca doit pas avoir de progress bar et ca soit s'afficher au centre en bas avec un zom » ; « revois le login et le register bien pro » ; « en fonction du design et du code couleurs genere des illustrations correspondantes ».

Il précise aussi : « le header doit rester fixe quand on scrolle vers le bas aussi ».

Raison : améliorer la présentation des formulaires.

## 5. Ce qui nous ferait changer d'avis
Ajustement des illustrations ou du rendu des notifications après revue des pages.

## Notes de révision

- **2026-12-07** : Aimé précise : « les illustrations doivent etre a gauche et les formulaires a droite et augmente la taille des illustrations » et « retravaille sur le hero de la page d'acceuil sans le laisser comme ca tout blanc mais je nai pas dit de le charger ». Les illustrations passent dans une colonne latérale sur ordinateur ; elles restent au-dessus sur mobile. Le hero reçoit un fond doux et un seul visuel de lot.

- **2026-12-07** : Aimé demande « met ces elements statiques dabord et le toast change son animation d'affichage en haut centre ». Ajout des aperçus de vente (attente, chronomètre figé, offre acceptée/refusée, gagnant), des états du salon et des exemples de notifications accessibles depuis le header. Les toasts passent en haut au centre avec Slide ; couleurs et barre de progression masquée conservées. Aucune logique serveur de vente ou de salon n'est ajoutée.

- **2026-12-07** : Aimé demande « retravaille sur les formulaires connexion inscription ». Finition visuelle : une carte commune avec illustration à gauche et formulaire à droite, liens d'accès au compte en haut, titres alignés à gauche, hauteurs et espacements des champs harmonisés. Pas de sous-titre ajouté, comportement d'authentification conservé.

- **2026-12-07** : Aimé demande « stylise les deux onglets connexion inscription » et un « effet du glissement sans impacter quelque chose ». Les deux routes conservent leurs URL et leurs handlers. Un layout Next.js partagé dans le groupe `(auth)` garde la carte et les onglets montés ; le curseur et l'apparition du formulaire sont animés en CSS. Aucun paquet supplémentaire.

- **2026-12-07** : Aimé demande que « le plaecholder devient le label avec une animation en partant en haut ». Les champs de connexion et d'inscription utilisent un label flottant CSS, qui reste en haut au focus, après saisie ou remplissage automatique. Le label HTML et les contraintes de validation sont conservés ; la hauteur des champs reste à 44 px.

- **2026-12-07** : Aimé demande « tous les champs input doivent avoir le meme format ». Extension du style flottant aux champs de recherche, d'offre, de chat, de gestion des lots et des annonces, y compris les zones de texte. Le sélecteur d'image garde son contrôle natif avec la même hauteur, le même fond et le même arrondi. Contraintes, valeurs initiales et actions conservées.

- **2026-12-07** : Aimé demande d'habiller l'espace vide en bas de la carte. Ajout d'un petit bloc de parcours « Connexion, Salon, Enchères » avec un lien vers les lots, dans l'espace déjà réservé ; mêmes dimensions de carte et mêmes transitions.

- **2026-12-07** : correction d'Aimé : « non je pparle du illustration ». Le bloc textuel proposé est retiré ; l'emplacement de l'illustration est à préciser avant modification.

- **2026-12-07** : Aimé précise qu'il souhaite « une illustration adapté a un bas de page », avec l'exemple d'un sol herbeux à adapter au projet. Une frise d'objets de collection sur une ligne de sol est générée en citron, noir et gris clair, puis intégrée comme décoration au bas de la colonne des formulaires. Aucun bloc de texte ajouté et aucune modification des dimensions de la carte.

- **2026-12-09** : Aimé demande « uniquement le design de la page details et du sallons », avec le lot à gauche, le salon à droite et des bulles différentes pour ses messages et ceux des autres. Il précise « ne le lance pas je vais le faire manuellement ». Réorganisation frontend, participants repliables et bulles aux couleurs de l'application. Lecture de `/api/auth/me` uniquement pour distinguer visuellement l'auteur courant ; événements et handlers métier conservés. Aucun démarrage de l'application.

- **2026-12-09** : Aimé demande un rendu « sobre » et « cohérente avec cette page et le style » en référence à l'accueil. Les cartes, bordures et gris reprennent le style existant. Retrait du motif de fond, des pastilles décoratives et des encadrés verts du détail ; conservation des bulles distinctes et de toute la logique du salon. Aucun lancement de l'application.

- **2026-12-09** : Aimé demande une illustration à la place de l'icône avant de rejoindre le salon. Une scène de participants discutant autour d'une vente en ligne est générée et intégrée uniquement à cet état. La logique de connexion est conservée et l'application n'est pas lancée.

- **2026-12-09** : Aimé demande le défilement vers le dernier message et un fond distinct pour la discussion. Ajout d'une référence au conteneur du chat et défilement lors du chargement des messages ou de leur réception ; seule la discussion défile. Fond sauge identique au hero, sans motif ni bordure. Aucun changement des échanges serveur et aucun lancement de l'application.
