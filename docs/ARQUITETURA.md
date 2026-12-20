# Arquitetura do SkillSwap (MVP)

Status: **aprovada pelo SkSw em 19/12/2026.** Toda decisão de arquitetura
passa por ele antes de virar código. Mudança aqui = PR com o motivo.

## Decisões

| # | Decisão | Alternativa descartada | Motivo |
| --- | --- | --- | --- |
| 1 | App web instalável (PWA) em **Next.js 16** (App Router, TypeScript) | App nativo (React Native/Flutter) | Um código para celular e computador, sem taxa de loja, deploy instantâneo |
| 2 | **Supabase** como back-end: Postgres, login, tempo real, arquivos | API própria (Node/Express) + banco separado | Plano gratuito cobre o MVP; login e chat prontos; menos código para manter |
| 3 | Regras de negócio críticas (pontos, agendamento, nível) em **funções do Postgres** (RPC), não no navegador nem em API | Lógica em rotas de API do Next | Transações atômicas, uma única fonte da verdade, impossível burlar pelo cliente |
| 4 | **Saldo = soma do extrato** (`point_transactions`), nunca um número editável | Coluna `saldo` no perfil | Auditável, sem saldo "perdido" por bug |
| 5 | Segurança por **Row Level Security** em todas as tabelas | Checagem só no código do app | O banco recusa acesso indevido mesmo se o front tiver bug |
| 6 | Login **sem senha**: link mágico por e-mail + Google | E-mail e senha; Apple | Menos suporte (esqueci a senha), Apple exige conta paga |
| 7 | Videochamada por **link externo** (Google Meet / Jitsi) | Vídeo próprio (WebRTC, Daily, Agora) | Custo zero e nada para desenvolver |
| 8 | Hospedagem na **Vercel** (plano Hobby) | Cloudflare Pages, Netlify | Integração nativa com Next.js e preview por PR |
| 9 | Componentes com **Mantine v9** (escolha do SkSw em 19/12) + **Tailwind CSS v4** para layout e espaçamento. Tema em `src/components/ui/theme.ts`, tokens em `globals.css`; o Mantine fica numa camada CSS antes dos utilitários do Tailwind. Guia em `docs/DESIGN.md` | Componentes próprios só com Tailwind; shadcn/ui | Componentes acessíveis prontos (foco, teclado, aria), menos código para os agentes manterem |
| 10 | Testes do banco em SQL rodando num Postgres no CI | Sem testes | O fluxo de pontos é o coração do produto |
| 11 | Testes end-to-end com **Playwright** contra um **Supabase local** (Docker) no CI; migrações vão para produção por `supabase db push` ao mergear na main (ambos aprovados em 19/12/2026) | Projeto Supabase de homologação; só teste manual | Grátis, isolado, testa login e pontos de verdade sem sujar dados reais |

## Camadas

```
Navegador (PWA, Next.js)
  ├─ Server Components  → leem dados com o cliente Supabase do servidor (RLS do usuário)
  ├─ Client Components  → formulários, chat em tempo real
  └─ src/proxy.ts       → renova a sessão e protege rotas
        │
Supabase
  ├─ Auth      → link mágico, Google
  ├─ Postgres  → tabelas + RLS + funções (book_slot, confirm_booking, ...)
  ├─ Realtime  → mensagens do chat
  └─ Storage   → fotos de perfil (quando entrar)
```

## Modelo de dados

| Tabela | Para quê |
| --- | --- |
| `profiles` | Perfil e **nível da conta** (basico, intermediario, avancado) |
| `categories` | 8 categorias do protótipo |
| `user_skills` | Habilidades que a pessoa ensina / quer aprender |
| `lessons` | Aula oferecida pelo mentor; `price_points` sai do nível (15/30/50) |
| `lesson_slots` | Horários livres de cada aula |
| `bookings` | Agendamento, com status e confirmações dos dois lados |
| `point_transactions` | Extrato: bônus, reserva, estorno, pagamento |
| `reviews` | Nota 1–5 do aprendiz para a aula concluída |
| `conversations`, `messages` | Chat 1:1 |
| `reports`, `user_blocks` | Denúncia e bloqueio |
| `user_balances` (visão) | Saldo do usuário logado |
| `mentor_stats` (visão) | Nota média, horas ensinadas, aulas publicadas |

## Funções do banco (chamadas pelo app via `supabase.rpc`)

| Função | Quem chama | O que faz |
| --- | --- | --- |
| `book_slot(slot, formato, dúvidas)` | Aprendiz | Confere saldo, ocupa o horário, reserva os pontos, abre a conversa |
| `cancel_booking(agendamento)` | Qualquer um dos dois, antes do horário | Devolve os pontos e libera o horário |
| `confirm_booking(agendamento)` | Cada um, depois do horário | Quando os dois confirmam, o mentor recebe |
| `report_no_show(agendamento)` | Cada um, 10 min após o início | Falta do aprendiz: mentor recebe. Falta do mentor: aprendiz recebe de volta |
| `submit_review(agendamento, nota, comentário)` | Aprendiz | Avalia e recalcula o nível do mentor |
| `settle_stale_bookings()` | pg_cron, a cada 30 min (o app não chama) | 48h após o fim da aula sem resolução: se alguém confirmou, mentor recebe; se ninguém, status `expirada` e aprendiz recebe de volta (aprovado em 19/12/2026) |

Regras de nível (provisórias): Intermediário = 5 h dadas, 3 aulas publicadas, nota ≥ 4,0.
Avançado = 20 h, 6 aulas, nota ≥ 4,5. O nível só sobe.

## Estrutura de pastas

```
src/
  app/
    (auth)/entrar/        login
    (app)/                telas logadas (barra inferior)
      inicio/ buscar/ aulas/[id]/ chat/ chat/[id]/ perfil/ perfil/[id]/ agendamentos/
    auth/callback/        retorno do login
    manifest.ts           PWA
  components/ui/          design system (UI/UX): tema Mantine, botões, campos, etiquetas...
  components/cards/       cards de domínio (aula, instrutor, conversa, pontos)
  components/screens/     telas só de apresentação (dados por props) + mock-data.ts
  app/design/             vitrine do design system e prévia das telas
  lib/supabase/           clientes do Supabase (browser, server, proxy)
  lib/points.ts           constantes espelhadas do banco
  types/database.ts       tipos do banco
  proxy.ts                proteção de rotas
supabase/
  migrations/             esquema, funções, RLS (em ordem)
  tests/                  testes SQL do fluxo de pontos
```
