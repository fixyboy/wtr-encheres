# D-010 · Images des lots

- **ID :** D-010
- **Date :** 2026-12-24
- **Auteurs :** membre de l'équipe (nom non communiqué), transcription et réalisation avec l'IA
- **Statut :** adopté
- **Commits :** aucun

## 1. Contexte

L'US07 demande une image pour chaque lot. Le formulaire actuel prévoit un fichier, des images existent dans
`public/lots/`, mais le modèle `Lot` ne stocke pas d'image. L'équipe souhaite prendre en charge à la fois un chemin ou
une URL existante et le téléversement d'un fichier.

Il faut choisir comment conserver les fichiers téléversés pour qu'ils restent accessibles après un redémarrage ou une
reconstruction Docker.

## 2. Options

- **Stockage local persistant** : enregistrer les fichiers téléversés dans un dossier public monté en volume Docker et
  stocker leur chemin dans le champ `Lot.image`. L'API accepte aussi un chemin ou une URL existante. Simple pour le
  projet, mais les fichiers dépendent du volume de la machine.
- **Stockage externe** : envoyer les fichiers vers un service de stockage externe et conserver leur URL dans
  `Lot.image`. Le stockage est indépendant du conteneur, mais nécessite un service et sa configuration.

## 3. Ce que l'IA a proposé

J'ai d'abord recommandé de commencer par enregistrer un chemin ou une URL vers une image déjà disponible. Après la
demande de prise en charge des deux formes, je propose ici le stockage local persistant dans un volume Docker, avec le
chemin conservé dans le modèle `Lot`. Le téléversement multipart nécessitera un parseur adapté côté serveur.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots du membre de l'équipe (24 décembre 2026)._

« C'est bon. Mets ça en place. »

Raison : pas donnée.

## 5. Ce qui nous ferait changer d'avis

Le déploiement sur plusieurs instances ou la perte du volume local pousserait à choisir un stockage externe.

## Notes de révision

_(Ajoutées à la fin, datées, quand la décision est révisée ou abandonnée. On ne modifie pas le texte au-dessus.)_
