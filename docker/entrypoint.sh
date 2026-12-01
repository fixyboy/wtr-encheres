#!/bin/sh
# Avant de lancer l'application : mettre la base à jour, puis charger les fixtures (sans doublons).
set -e
npx prisma migrate deploy
npx prisma db seed
exec "$@"
