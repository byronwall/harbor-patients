#!/usr/bin/env bash
set -euo pipefail
export APP_IMAGE="${APP_IMAGE:-harbor:proof}" PORT="${PORT:-8124}"
project="harbor-check-$$"
compose() { docker compose -p "$project" "$@"; }
trap 'compose down -v' EXIT
docker build -t "$APP_IMAGE" .
compose up -d --wait --wait-timeout 180 || { compose logs app; exit 1; }
compose exec -T app seed | grep 'Patients: 0 inserted, 120 skipped. Notes: 0 inserted, 180 skipped.'
export BASE_URL="http://127.0.0.1:$PORT"
curl -fsS "$BASE_URL/health" | grep '"status":"ok"'
pnpm e2e
compose restart app
compose up -d --wait --wait-timeout 180
curl -fsS "$BASE_URL/patients?size=1" | grep '"total":120'
