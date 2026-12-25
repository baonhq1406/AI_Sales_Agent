#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node --test tests/workflows.test.cjs
docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < tests/db_integration.sql
docker compose exec -T api npm run typecheck
docker compose exec -T web npm run typecheck
curl -fsS http://localhost:${API_PORT:-3000}/api/v1/health
echo
echo 'Các kiểm tra tự động cục bộ đã qua. Demo Gmail/Groq thật theo HUONG_DAN_KHOA.md.'
