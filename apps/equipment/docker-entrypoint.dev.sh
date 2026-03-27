#!/bin/sh
set -e

mkdir -p /app/dist /app/node_modules

HASH_FILE=/app/node_modules/.deps-hash
CURRENT_HASH=$(cat /app/package.json /app/package-lock.json 2>/dev/null | sha256sum | awk '{print $1}')
STORED_HASH=""

if [ -f "$HASH_FILE" ]; then
  STORED_HASH=$(cat "$HASH_FILE")
fi

if [ ! -d /app/node_modules/@nestjs/common ] || [ "$CURRENT_HASH" != "$STORED_HASH" ]; then
  echo "[deps] installing npm dependencies for equipment"
  npm install
  echo "$CURRENT_HASH" > "$HASH_FILE"
fi

chown -R node:node /app/dist /app/node_modules 2>/dev/null || true

exec su-exec node "$@"
