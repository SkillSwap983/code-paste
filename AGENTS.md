<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Regras do projeto SkillSwap

- Leia `docs/ARQUITETURA.md` antes de começar. Decisões de arquitetura novas ou mudanças nelas
  precisam de aprovação do SkSw: proponha no PR ou na thread, não implemente antes.
- Cada agente tem um papel (banco de dados, backend, frontend, UI/UX...). Fique nos arquivos do seu papel:
  - Banco de dados: `supabase/migrations/`, `supabase/tests/`, `src/types/database.ts`.
  - Backend: Server Actions, Route Handlers, `src/lib/` (exceto `src/lib/supabase/` sem combinar).
  - Frontend: páginas em `src/app/`, componentes em `src/components/`.
  - UI/UX: `src/app/globals.css`, `src/components/ui/`, layout visual das telas.
  - QA/DevOps: `e2e/`, `playwright.config.ts`, `.github/workflows/`, `supabase/config.jsonc`, `vercel.json`, `scripts/`, `docs/DEPLOY.md`.
- Nunca edite uma migração já mergeada: crie uma nova. Atualize `src/types/database.ts` no mesmo PR.
- Pontos e agendamentos só mudam pelas funções do banco (`supabase.rpc`). Nada de escrever no extrato pelo app.
- Textos da interface em português do Brasil.
- Antes do PR: `npm run lint`, `npm run typecheck`, `npm run build` e, se mexeu no banco, `npm run db:test`.
  Com Docker, rode também `npm run e2e:local` (o CI roda de qualquer jeito). Mudou uma tela coberta
  por teste E2E? Atualize o teste no mesmo PR.
