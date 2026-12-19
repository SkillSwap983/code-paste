#!/usr/bin/env bash
# Aplica as migrações num Postgres descartável e roda os testes do fluxo de pontos.
# Uso: DATABASE_URL=postgres://postgres@localhost:5432/postgres npm run db:test
set -euo pipefail
: "${DATABASE_URL:?defina DATABASE_URL apontando para um Postgres local descartável}"
DB="skillswap_test"
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -c "drop database if exists $DB" -c "create database $DB"
for f in supabase/tests/supabase_stub.sql supabase/migrations/*.sql supabase/tests/points_flow.sql; do
  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -c "\\c $DB" -f "$f" > /dev/null
done
echo "Migrações e testes de pontos OK"
