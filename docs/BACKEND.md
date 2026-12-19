# Backend do SkillSwap

Status: **aprovada pelo SkSw em 19/12/2026.** Mudança aqui = PR com o motivo.
Complementa `docs/ARQUITETURA.md` (não muda nenhuma decisão aprovada lá).

## Decisões para aprovar

| # | Decisão | Alternativa descartada | Motivo |
| --- | --- | --- | --- |
| B1 | **Camada de dados em `src/lib/`**: leituras em `src/lib/data/`, mutações como Server Actions em `src/lib/actions/`. Páginas só chamam essas funções | Cada página consulta o Supabase do seu jeito | Um único lugar com as regras de acesso; a futura IA reaproveita as mesmas funções como "ferramentas" |
| B2 | **Zod 4** para validar toda entrada de Server Action (`src/lib/validation/`), com os mesmos esquemas usados nos formulários | Validação manual | Server Actions são endpoints públicos: precisam validar; esquemas tipados também servem de definição de ferramenta para a IA |
| B3 | **Retorno padrão** `{ ok: true, data } \| { ok: false, error, fieldErrors? }`, mensagens em pt-BR. Erros das funções do banco (`raise exception`) viram a mensagem para o usuário | Lançar exceções até a tela | O front mostra o erro sem `try/catch`; os textos do banco já estão em português |
| B4 | **Onboarding**: o layout das telas logadas chama `requireOnboardedUser()`; quem tem `onboarded = false` vai para `/boas-vindas` (nome, curso, instituição, cidade, habilidades que ensina/aprende) | Checar no `proxy.ts` | Evita uma consulta ao banco em toda requisição |
| B5 | **Chat**: envio por Server Action (`sendMessage`), recebimento em tempo real com Supabase Realtime (`postgres_changes` em `messages`, já publicado) num hook `useConversation` | Inserir direto do navegador | Ponto único para validar, limitar spam e, no futuro, moderar com IA; RLS continua valendo na assinatura |
| B6 | **E-mails pelo Gmail do projeto** (SMTP com senha de app), de dois jeitos: (a) SMTP no Supabase Auth para o link de login; (b) `nodemailer` nas actions para avisos (novo agendamento, cancelamento) e lembrete diário via Vercel Cron. *Revisada em 19/12/2026: sem domínio próprio, o Resend não serve* | E-mail padrão do Supabase; Resend; Brevo | O SMTP padrão do Supabase só envia para a equipe. Gmail: grátis, ~500/dia, entrega bem sem domínio. Trocar de provedor depois = mudar `src/lib/email/send.ts` |
| B7 | **Chave secreta do Supabase só no servidor** (`SUPABASE_SECRET_KEY`), usada apenas em `src/lib/admin.ts` com `server-only`, para o cron e para buscar o e-mail dos participantes | Função no banco que expõe e-mails | O cron precisa ler agendamentos de todos; a chave nunca vai ao navegador |
| B8 | **Métricas**: Vercel Web Analytics (grátis no Hobby, sem cookies) para visitas + visões SQL de funil lidas no painel do Supabase (cadastros, onboarding, aulas publicadas, agendamentos, concluídas, nota média, retenção semanal) | Ferramenta externa (PostHog, GA) | Tudo sai das tabelas que já existem; nada de dado pessoal em terceiros. As visões ficam com a thread de banco |

## Pontos de atenção

- **E-mail.** Sem domínio próprio, os e-mails saem de um Gmail do projeto (passo a passo em `docs/DEPLOY.md`).
  Se um dia houver domínio, dá para voltar ao Resend mudando só `src/lib/email/send.ts`.
- **Cron do plano Hobby** roda no máximo uma vez por dia: lembrete às 8h com as aulas do dia.

## Regra: nada de consulta duplicada ou desnecessária (pedido do SkSw, 19/12/2026)

- Leituras usadas em mais de um lugar da mesma tela usam `cache()` do React (uma ida ao banco por requisição).
- Nunca uma consulta por item de lista (N+1): buscar todos de uma vez com `.in(...)` e juntar no código.
- Identidade do usuário por `getClaims()` (JWT validado localmente), não `getUser()` (ida ao servidor de Auth).
- Não repetir no app uma checagem que o banco já faz (gatilhos e funções): traduzir a mensagem de erro dele.

## Contrato com o frontend

Leituras (Server Components chamam direto):

| Arquivo | Funções |
| --- | --- |
| `src/lib/data/profile.ts` | `getMyProfile()`, `getProfile(id)`, `getMyBalance()`, `getMyTransactions()`, `requireOnboardedUser()` |
| `src/lib/data/lessons.ts` | `listCategories()`, `listLessons({ categoria, busca })`, `getLesson(id)`, `listMyLessons()` |
| `src/lib/data/bookings.ts` | `listMyBookings({ papel, status })`, `getBooking(id)` |
| `src/lib/data/chat.ts` | `listConversations()`, `getMessages(conversaId)` |

Mutações (Server Actions, `"use server"`):

| Arquivo | Actions |
| --- | --- |
| `src/lib/actions/profile.ts` | `completeOnboarding`, `updateProfile`, `addSkill`, `removeSkill` |
| `src/lib/actions/lessons.ts` | `createLesson`, `updateLesson`, `addSlots`, `removeSlot` |
| `src/lib/actions/bookings.ts` | `bookSlot`, `cancelBooking`, `confirmBooking`, `reportNoShow`, `submitReview` |
| `src/lib/actions/chat.ts` | `sendMessage`, `markConversationRead` |
| `src/lib/actions/safety.ts` | `reportUser`, `blockUser`, `unblockUser` |

Cliente: `src/lib/chat/use-conversation.ts` (tempo real).

## Ordem de entrega (um PR pequeno por item)

1. Base: Zod, tipo de retorno, mapeamento de erros, `requireOnboardedUser`, leituras de perfil e saldo, onboarding.
2. Catálogo: categorias, aulas, horários (leitura e criação pelo mentor).
3. Agendamento e pontos: actions sobre as funções do banco.
4. Chat em tempo real.
5. E-mails (Gmail SMTP) e cron de lembrete.
6. Métricas (Analytics + visões de funil com a thread de banco).
