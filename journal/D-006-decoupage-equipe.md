# D-006 · Le découpage du travail en 16 user stories

- **ID :** D-006
- **Date :** 2026-12-01
- **Auteurs :** Fouad HASSANEIN (rédigé avec Claude, IA)
- **Statut :** adopté
- **Commits :** le commit « socle » qui ajoute ce fichier

## 1. Contexte

Le projet est noté à 3, mais en soutenance chacun peut être interrogé sur n'importe quelle partie. Il faut répartir les
10 points de fonctionnalités et le reste (connexion, lots, espace admin) sans que deux personnes travaillent sur les
mêmes fichiers.

## 2. Options

**A. Trois parties par technique** (la proposition de l'IA dans la première version de `docs/PROJET.md` §5) :
A = salons, chat, présence et modération (WebSocket) ; B = lots, offres, compte à rebours, clôture (WebSocket) ;
C = actualités, notifications, tableau de bord (SSE). Le socle (Docker, connexion, base) à faire ensemble d'abord.
- ➕ Chacun maîtrise une technique de bout en bout.
- ➖ La partie C ne fait que du SSE ; la connexion n'appartient à personne.

**B. 16 user stories réparties par l'équipe** (envoyées sur Discord le 1er décembre) : Aimé US01-US06 (connexion,
salons, présence, chat, supervision, actualités), Joel US07-US11 (lots, lancement, offres, clôture), Fouad US12-US16
(espace admin, tableau de bord, modération, notifications).
- ➕ Chaque user story a un responsable, un front et un back ; la connexion (US01) a un propriétaire ; chacun touche au
  moins deux techniques (REST et WebSocket ou SSE).
- ➖ Tout dépend d'US01 (Aimé), qui doit arriver vite. Aimé a 6 user stories. La supervision (US05, Aimé) et la
  modération (US15, Fouad) touchent la même vue admin d'un salon.

## 3. Ce que l'IA a proposé

L'IA (Claude) avait proposé l'option A dans le plan. Quand l'équipe a envoyé l'option B, l'IA l'a recopiée telle
quelle et a seulement :

- rangé le code **par personne** : un dossier par module dans `server/` (`auth`, `rooms`, `news` pour Aimé ; `lots`,
  `auction` pour Joel ; `admin`, `notifications` pour Fouad), chacun déjà branché sur le serveur, pour éviter les
  conflits de merge ;
- relié chaque point du barème à une user story (`docs/PROJET.md` §2) ;
- conseillé de faire **US01 en premier**, puis US07-US08, car les autres en dépendent ;
- listé les points de contact entre modules (`notify()` de Fouad appelé par Joel ; le tableau de bord qui lit la
  présence d'Aimé et les prix de Joel ; la vue admin partagée US05/US15) ;
- suggéré une répartition des bonus, qui ne sont dans aucune user story (`docs/PROJET.md` §5), en tenant compte de la
  charge d'Aimé. Cette suggestion n'est pas décidée.

## 4. Ce qu'on a décidé et pourquoi

_Transcrit par l'IA à partir des mots de Fouad (1er décembre)._

L'équipe a choisi l'option B : chacun a envoyé ses user stories sur Discord (captures transmises par Fouad : « now here
is what my team have sent me : … for aime … for joel and … for me! »). Raison : pas donnée.

Le rangement du code par personne a été fait par l'IA ; l'équipe ne l'a pas encore discuté.

## 5. Ce qui nous ferait changer d'avis

- US01 (connexion) prend du retard et bloque les deux autres → quelqu'un aide Aimé, ou on code avec un faux
  utilisateur en attendant.
- Quelqu'un finit bien avant les autres → il prend les bonus, ou une partie des user stories d'un autre.
- La vue admin d'un salon (US05 + US15) crée des conflits entre Aimé et Fouad → la confier à une seule personne.

## Notes de révision

_(Aucune pour l'instant.)_
