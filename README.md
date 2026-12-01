# Enchères en direct

Projet final du module **Web Temps Réel** (ESGI 2026-2027) : un site d'enchères en direct où chaque lot se vend en
quelques minutes devant des enchérisseurs connectés en même temps. WebSocket (socket.io) pour les salles, le chat,
les offres et la modération ; SSE pour le fil d'actualités, les notifications et le tableau de bord.

> 🚧 **Le code n'est pas encore là.** Pour l'instant :
> - [`docs/PROJET.md`](docs/PROJET.md) : le plan (ce qu'on construit, le barème, la stack, le contrat d'événements, qui fait quoi) ;
> - [`PROGRESS.md`](PROGRESS.md) : l'avancement ;
> - [`journal/`](journal/README.md) : le journal des décisions (une fiche par choix de conception).

## Équipe

| Prénom | NOM | Classe |
|---|---|---|
| Fouad | HASSANEIN | _à compléter_ |
| Joel | NGOUBE | _à compléter_ |
| Aimé | KAFANDOU | _à compléter_ |

## Stack

Next.js (App Router) servi par un serveur Express qui porte aussi socket.io et SSE, le tout en TypeScript · PostgreSQL + Prisma · Docker Compose ([D-003](journal/D-003-nextjs.md))

## Lancer le projet

_À venir avec le socle._ Le projet se lancera avec :

```bash
cp .env.example .env
docker compose up --build -d
```

## Variables d'environnement

_À venir : chaque variable du `.env` expliquée, avec une valeur qui marche en local._

## Fixtures

_À venir : comment charger les jeux de données._

## Comptes de test

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Commissaire-priseur (`ADMIN`) | _à venir_ | _à venir_ |
| Enchérisseur (`USER`) | _à venir_ | _à venir_ |

## Site déployé

_À venir (bonus)._

## Contribuer

On ne pousse jamais directement sur `main` : une branche par fonctionnalité, une pull request que chacun peut merger
([D-004](journal/D-004-tout-le-monde-merge.md)). Détails dans [`docs/PROJET.md` §6](docs/PROJET.md#6-organisation-git).
