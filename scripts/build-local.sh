#!/usr/bin/env bash
# Build and start the complete local stack.
set -euo pipefail
[ -f .env ] || cp .env.example .env
docker compose up --build -d
docker compose ps
echo "Storefront: http://localhost:8080 | API health: http://localhost:3000/health"
