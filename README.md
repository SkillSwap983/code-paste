# SkillSwap

Plataforma gratuita de troca de habilidades: quem aprende gasta pontos, quem ensina ganha pontos.
MVP em Next.js (PWA) + Supabase. Arquitetura em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Rodar localmente

1. Node 22 ou mais novo.
2. `npm install`
3. Crie um projeto gratuito no [Supabase](https://supabase.com) e rode, no SQL Editor, os arquivos de
   `supabase/migrations/` em ordem (ou `npx supabase db push` com a CLI ligada ao projeto).
4. Copie `.env.example` para `.env.local` e preencha a URL e a chave publicável do projeto
   (Project Settings > API).
5. No Supabase, em Authentication > URL Configuration, adicione `http://localhost:3000/auth/callback`
   (e a URL da Vercel) às Redirect URLs. Para login com Google, ative o provedor em Authentication > Providers.
6. `npm run dev` e abra http://localhost:3000

Sem o `.env.local` o app abre mesmo assim, com um aviso, para quem só mexe no visual.

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera os tipos de rota e roda o TypeScript |
| `npm run build` | Build de produção |
| `npm run e2e:local` | Sobe um Supabase local (Docker), aplica as migrações e roda os testes end-to-end com Playwright |
| `npm run db:test` | Aplica as migrações num Postgres local descartável e testa o fluxo de pontos (precisa de `DATABASE_URL`) |

## Deploy

Passo a passo de Vercel, Supabase e login em [docs/DEPLOY.md](docs/DEPLOY.md).
