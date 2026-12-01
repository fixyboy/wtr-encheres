# Une seule image pour tout le projet : Next.js (pages) + Express (API, SSE, socket.io).
FROM node:26-alpine AS base
WORKDIR /app
# Pas de bannière « nouvelle version de Prisma » à chaque démarrage.
ENV PRISMA_HIDE_UPDATE_MESSAGE=true

# 1. Les dépendances (cette étape n'est refaite que si package.json, le lockfile ou le schéma changent).
FROM base AS deps
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

# 2. Dev : rechargement auto, le code arrive par `docker compose watch` (voir compose.dev.yaml).
FROM deps AS dev
COPY . .
ENV NODE_ENV=development
EXPOSE 3000
ENTRYPOINT ["sh", "docker/entrypoint.sh"]
CMD ["npm", "run", "dev"]

# 3. Production (soutenance) : on compile les pages Next.js, puis on lance le serveur.
FROM deps AS prod
COPY . .
ENV NODE_ENV=production
RUN npm run build
EXPOSE 3000
ENTRYPOINT ["sh", "docker/entrypoint.sh"]
CMD ["npm", "run", "start"]
