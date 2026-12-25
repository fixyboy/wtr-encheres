# D-013 · Ordonnancement de la clôture automatique

- **ID :** D-013
- **Date :** 2026-12-24
- **Auteurs :** IA, proposition à discuter avec l'équipe
- **Statut :** adopté
- **Commits :** aucun

## 1. Contexte

L'US11 demande de clôturer automatiquement une vente à son échéance, d'enregistrer son gagnant, puis de diffuser
`lot:closed`. Le schéma contient déjà `status`, `endsAt` et `winnerId`, et le contrat partagé définit déjà
`lot:closed`. Il reste à choisir comment le serveur déclenche la clôture sans oublier les enchères encore ouvertes
après un redémarrage.

## 2. Options

- **Un minuteur par lot, restauré au démarrage** : programmer la clôture à `endsAt`, reprogrammer le minuteur lors
  d'une prolongation, et recréer les minuteurs des lots `OPEN` au démarrage du serveur. Cela évite les requêtes
  périodiques et conserve la clôture après redémarrage, mais nécessite de gérer les minuteurs en mémoire.
- **Un balayage périodique des lots échus** : lancer une vérification régulière des lots `OPEN` dont `endsAt` est
  dépassé. Cela reprend naturellement après un redémarrage et n'exige pas de conserver un minuteur par lot, mais
  interroge la base même quand aucune vente n'est à clôturer et la précision dépend de l'intervalle choisi.

## 3. Ce que l'IA a proposé

Je recommande un minuteur par lot restauré au démarrage : il ferme les ventes à l'heure prévue sans interroger la
base en continu, et la restauration des lots `OPEN` couvre le redémarrage du serveur. Il faudra le reprogrammer après
chaque prolongation et vérifier l'échéance en base avant de clôturer.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots du membre de l'équipe (24 décembre 2026)._

« per_lot_timer »

Raison : pas donnée.

## 5. Ce qui nous ferait changer d'avis

Si la simplicité de reprise au redémarrage prime sur la précision et l'absence de requêtes périodiques, l'équipe
pourrait choisir le balayage périodique.

## Notes de révision

_(Ajoutées à la fin, datées, quand la décision est révisée ou abandonnée. On ne modifie pas le texte au-dessus.)_
