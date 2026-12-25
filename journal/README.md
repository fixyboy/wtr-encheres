# Journal des décisions (ADR)

Un fichier par décision de conception : `journal/D-xxx-slug.md` (numéros à la suite : D-001, D-002…).

On y garde **pourquoi** on a choisi, **ce que l'IA a proposé** et **ce que nous avons décidé**. En soutenance,
l'enseignant peut demander à chacun de justifier n'importe quel choix technique : c'est ici qu'on le retrouve.

## Les règles

1. **Avant** de mettre en œuvre une décision, on rédige l'entrée avec le statut `proposé`.
2. La section « Ce qu'on a décidé et pourquoi » contient **la décision d'un membre de l'équipe, jamais celle de l'IA**.
   Si le membre ne veut pas la rédiger, l'IA peut la **transcrire** à partir de ses mots (citation + mention
   « transcrit par l'IA »), sans ajouter de raisons. Une fois remplie, le statut passe à `adopté` (règle révisée le
   1er décembre, voir D-001).
3. La section « Ce que l'IA a proposé » est **honnête** : ce que l'IA a vraiment recommandé, même si c'était faux ou rejeté.
4. On commite l'entrée **avant ou avec** le code qu'elle concerne, **jamais après coup**. Les commits sont listés dans l'en-tête.
5. Quand une décision change : statut `révisé` ou `abandonné`, et une **note datée ajoutée à la fin**.
   On ne réécrit **jamais** le texte d'origine.

Statuts : `proposé` · `adopté` · `révisé` · `abandonné`

## Index

| ID                                      | Décision                                                                         | Statut    |
| --------------------------------------- | -------------------------------------------------------------------------------- | --------- |
| [D-001](D-001-journal-des-decisions.md) | Tenir un journal des décisions (ADR)                                             | révisé    |
| [D-002](D-002-framework-front.md)       | Le framework front                                                               | abandonné |
| [D-003](D-003-nextjs.md)                | Passer à Next.js                                                                 | adopté    |
| [D-004](D-004-tout-le-monde-merge.md)   | Tout le monde peut merger                                                        | adopté    |
| [D-005](D-005-socle-technique.md)       | Le socle technique : style, Docker et outils                                     | adopté    |
| [D-006](D-006-decoupage-equipe.md)      | Le découpage du travail en 16 user stories                                       | adopté    |
| [D-007](D-007-simplicite.md)            | La simplicité d'abord : une appli simple qui marche, avec ce qu'on a vu en cours | adopté    |

| [D-008](D-008-pages-statiques.md) | Présentation des pages et maquettes statiques | adopté |

| [D-009](D-009-toastify-illustrations.md) | Notifications Toastify et illustrations des formulaires | adopté |
| [D-010](D-010-images-des-lots.md) | Images des lots | adopté |
| [D-011](D-011-declenchement-enchere.md) | Déclenchement d'une enchère | adopté |
| [D-012](D-012-chargement-historique-offres.md) | Chargement de l'historique des offres | adopté |
| [D-013](D-013-ordonnancement-cloture-automatique.md) | Ordonnancement de la clôture automatique | adopté |

## Modèle à copier

```markdown
# D-xxx · Titre court de la décision

- **ID :** D-xxx
- **Date :** AAAA-MM-JJ
- **Auteurs :** qui a rédigé (et « rédigé avec Claude, IA » si c'est le cas)
- **Statut :** proposé
- **Commits :** les commits qui mettent en œuvre la décision

## 1. Contexte

Le problème, les contraintes (sujet, barème, délais), ce qui pousse à décider maintenant.

## 2. Options

Au moins 2, chacune avec ses avantages et ses inconvénients.

## 3. Ce que l'IA a proposé

Ce que l'IA a recommandé, honnêtement, même si c'était faux ou rejeté ensuite.

## 4. Ce qu'on a décidé et pourquoi

_À écrire par l'équipe, pas par l'IA._

## 5. Ce qui nous ferait changer d'avis

Les signaux concrets qui rouvriraient la décision.

## Notes de révision

_(Ajoutées à la fin, datées, quand la décision est révisée ou abandonnée. On ne modifie pas le texte au-dessus.)_
```
