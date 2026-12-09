# D-008 · Présentation des pages et maquettes statiques

- **ID :** D-008
- **Date :** 2026-12-07
- **Auteurs :** Aimé (demande), transcription et réalisation avec l'IA
- **Statut :** adopté
- **Commits :** non commité

## 1. Contexte
Aimé demande une interface cohérente avec les formulaires et des pages statiques correspondant au sujet.

## 2. Options
- Conserver la page de statut et les écrans absents : moins de travail, pas de parcours visuel complet.
- Ajouter les écrans statiques avec des données d'exemple : permet de revoir le parcours avant de brancher les modules.

## 3. Ce que l'IA a proposé
Garder la palette citron, blanc et noir, créer les écrans de consultation et d'administration, signaler les exemples et conserver le tableau de bord connecté. Ne pas présenter ces maquettes comme des fonctionnalités temps réel terminées.

## 4. Ce qu'on a décidé et pourquoi
_Transcrit par l'IA à partir des mots d'Aimé (7 décembre 2026)._

« Supprimme le sous titre dans les formulaires, augmente un peu la taille du texte connexion pareil pour ol'inscription et augmente un ptit peu les tailles des textes et diiminue les marges a gauche et droite » ; « en fonction du sujet constuit les autres pages statiques avec le meme design ».

Raison donnée : « ca doit etreser vraiment pro ».

Cette demande autorise les maquettes frontend des différents rôles ; elle ne change pas la répartition des modules serveur du groupe.

## 5. Ce qui nous ferait changer d'avis
Les données et les actions seront remplacées par les API et événements existants lorsque chaque membre implémentera ses user stories.

## Notes de révision

- **2026-12-07** : Aimé demande « retravaille aussi sur e design du tableau de bord, et le tableau doit etre un vrai tableau avec des bordures bien pro ». Grille à bordures horizontales et verticales, en-têtes contrastés, prix alignés à droite, cartes de synthèse harmonisées et états de chargement/absence de données. Le tableau de bord conserve ses connexions REST, SSE et Socket.IO.
