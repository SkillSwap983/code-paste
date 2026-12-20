#!/usr/bin/env bash
# Sobe o Supabase local (Docker), aplica as migrações do zero e roda os testes end-to-end.
# Uso: npm run e2e:local            (todos)
#      npm run e2e:local -- auth    (só arquivos que batem com "auth")
# Precisa de Docker. Não toca no Supabase de produção.
set -euo pipefail

SERVICES_OFF="studio,imgproxy,edge-runtime,vector,logflare,supavisor,postgres-meta"

if ! npx supabase status > /dev/null 2>&1; then
  npx supabase start -x "$SERVICES_OFF"
fi
npx supabase db reset > /dev/null

# Exporta URL e chaves do Supabase LOCAL (valores fixos de desenvolvimento, não são segredos de produção)
eval "$(npx supabase status -o env 2>/dev/null | grep -E '^(API_URL|PUBLISHABLE_KEY|SECRET_KEY|MAILPIT_URL)=')"
export NEXT_PUBLIC_SUPABASE_URL="$API_URL"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="$PUBLISHABLE_KEY"
export SUPABASE_SECRET_KEY="$SECRET_KEY"
export MAILPIT_URL="${MAILPIT_URL:-http://127.0.0.1:54324}"
export NEXT_PUBLIC_SITE_URL="http://localhost:3000"

if [ -n "${CI:-}" ]; then npm run build; fi
npx playwright test "$@"
