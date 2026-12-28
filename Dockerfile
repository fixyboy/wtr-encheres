FROM node:26-alpine AS base
WORKDIR /app

ENV PRISMA_HIDE_UPDATE_MESSAGE=true

FROM base AS deps
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

FROM deps AS dev
COPY . .
ENV NODE_ENV=development
EXPOSE 3000
ENTRYPOINT ["sh", "docker/entrypoint.sh"]
CMD ["npm", "run", "dev"]

FROM deps AS prod
COPY . .
ENV NODE_ENV=production
RUN npm run build
EXPOSE 3000
ENTRYPOINT ["sh", "docker/entrypoint.sh"]
CMD ["npm", "run", "start"]
