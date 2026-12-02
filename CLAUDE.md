# CLAUDE.md

Live auction site, final project of the ESGI "Web Temps Réel" module (group of 3: Fouad, Joel, Aimé).
WebSocket (socket.io) for rooms, chat, bids and moderation; SSE for the news feed, notifications and the admin dashboard.

- Plan (subject summary, grading, stack, event contract, split): `docs/PROJET.md`
- Progress: `PROGRESS.md`
- Design decisions: `journal/` (rules and template in `journal/README.md`)
- Stack (D-003, adopted): Next.js App Router pages served by an Express custom server that also hosts socket.io, the
  SSE routes and `/api`; PostgreSQL + Prisma; Docker Compose.
- Docs, README and journal entries are written in French.

## Rule n°1 for the code: keep it simple (D-007)

The goal is a **simple app that works** at the defense, built with **what the course taught, nothing more**: Express
routes, socket.io (rooms, acknowledgements, middlewares, `io.to(...).emit`), SSE (`text/event-stream` + `EventSource`).

- Write the shortest code that its owner can explain line by line at the defense (the teacher asks anyone anything).
- No new library, abstraction, generic helper, cache, retry logic or optimization unless the feature can't work
  without it. No "nice to have" beyond the user story.
- A plain `confirm()` / `alert()` and a basic Tailwind list are fine for the UI; don't polish.
- When in doubt, do it the way the course TPs did it.

## Layout and ownership (D-006)

The team split the work into 16 user stories (`docs/USER-STORIES.md`). Each person owns their server folders; the
wiring files are shared and already call every module.

- Aimé: `server/auth` (US01), `server/rooms` (US02-US05), `server/news` (US06)
- Joel: `server/lots` (US07-US08), `server/auction` (US09-US11)
- Fouad: `server/admin` (US12-US15), `server/notifications` (US16)
- Shared (socle): `server/index.ts`, `api.ts`, `sse.ts`, `socket.ts`, `env.ts`, `db.ts`, `lib/sse-hub.ts`,
  `shared/events.ts` (typed socket.io + SSE contract), `prisma/`, `app/layout.tsx`, `lib/`, `components/ui/`.
  Change these only in a small separate PR, and tell the group.
- Prisma client is generated into `generated/prisma` (import from `../generated/prisma/client`, use `server/db.ts`).
- When helping one teammate, stay inside their folders and user stories; don't build other people's features.

## Commands

- Run like the defense: `docker compose up --build -d` (http://localhost:3000; migrations + seed run on container start)
- Dev in Docker with live reload: `npm run docker:dev`
- Checks before a PR: `npm run typecheck` and `npm run lint`
- After editing `prisma/schema.prisma`: `npm run db:migrate -- --name <change>` (db container running, `.env` copied)

## Design decisions: the ADR journal (mandatory)

- **Before any design decision** (stack, library, architecture, data model, event contract, folder structure, Git or
  Docker setup…), draft an entry `journal/D-xxx-slug.md` (next free number, format in `journal/README.md`) with status
  `proposé`, then **stop and let the team decide**. Don't implement a decision that is still `proposé`.
- **Never decide for the team.** Fill the "Ce qu'on a décidé et pourquoi" section **only by transcribing** a decision a
  team member actually gave (in chat or elsewhere): start with « _Transcrit par l'IA à partir des mots de X (date)_ »,
  quote their words, and never add reasons they didn't give (write « Raison : pas donnée » instead). If no decision
  was given, leave the placeholder `_À écrire par l'équipe, pas par l'IA._`. (Rule revised 2026-12-01, see D-001.)
- The "Ce que l'IA a proposé" section must be honest: what you actually recommended, including advice that was wrong,
  unverified or rejected.
- Commit each entry **before or with** the code it covers, never after the fact. List the implementing commits in the
  entry's header.
- When a decision changes: set the status to `révisé` or `abandonné` and append a dated note under "Notes de révision".
  Never rewrite the earlier text.
- Keep the index table in `journal/README.md` up to date.

## Git

- `main` is protected and must always start with `docker compose up --build -d` (otherwise the project gets 0/20).
- One branch per feature and a pull request; anyone can merge their own PR (no approval required, D-004). Before
  merging, `docker compose up --build -d` must work. Update `PROGRESS.md` in the PR that finishes something.
- **No AI attribution, ever**: no `Co-Authored-By: Claude …` trailer, no "Generated with Claude Code" line in commits or
  pull requests. Claude must never appear among the repo's contributors. (Honest AI notes belong in `journal/`, section
  « Ce que l'IA a proposé ».)
