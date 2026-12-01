# CLAUDE.md

Live auction site, final project of the ESGI "Web Temps Réel" module (group of 3: Fouad, Joel, Aimé).
WebSocket (socket.io) for rooms, chat, bids and moderation; SSE for the news feed, notifications and the admin dashboard.

- Plan (subject summary, grading, stack, event contract, split): `docs/PROJET.md`
- Progress: `PROGRESS.md`
- Design decisions: `journal/` (rules and template in `journal/README.md`)
- Stack (D-003, proposed): Next.js App Router pages served by an Express custom server that also hosts socket.io, the
  SSE routes and `/api`; PostgreSQL + Prisma; Docker Compose.
- Docs, README and journal entries are written in French.

## Design decisions: the ADR journal (mandatory)

- **Before any design decision** (stack, library, architecture, data model, event contract, folder structure, Git or
  Docker setup…), draft an entry `journal/D-xxx-slug.md` (next free number, format in `journal/README.md`) with status
  `proposé`, then **stop and let the team decide**. Don't implement a decision that is still `proposé`.
- **Never write the "Ce qu'on a décidé et pourquoi" section yourself**, even if the decision seems obvious from the
  chat. Leave the placeholder `_À écrire par l'équipe, pas par l'IA._`; a team member writes it and sets the status to
  `adopté`.
- The "Ce que l'IA a proposé" section must be honest: what you actually recommended, including advice that was wrong,
  unverified or rejected.
- Commit each entry **before or with** the code it covers, never after the fact. List the implementing commits in the
  entry's header.
- When a decision changes: set the status to `révisé` or `abandonné` and append a dated note under "Notes de révision".
  Never rewrite the earlier text.
- Keep the index table in `journal/README.md` up to date.

## Git

- `main` is protected and must always start with `docker compose up --build -d` (otherwise the project gets 0/20).
- One branch per feature, a pull request reviewed by another member. Update `PROGRESS.md` in the PR that finishes something.
- **No AI attribution, ever**: no `Co-Authored-By: Claude …` trailer, no "Generated with Claude Code" line in commits or
  pull requests. Claude must never appear among the repo's contributors. (Honest AI notes belong in `journal/`, section
  « Ce que l'IA a proposé ».)
