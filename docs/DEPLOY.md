# Deploy do SkillSwap (custo zero)

Produção = **Vercel Hobby** (app) + **Supabase Free** (banco, login, chat). Tudo pelo painel de cada
serviço; nenhuma chave entra no repositório. Faça na ordem.

## 1. Supabase (uma vez)

1. Em [supabase.com](https://supabase.com) > New project: nome `skillswap`, região **South America
   (São Paulo)**, senha do banco forte (guarde num gerenciador de senhas, ela vira um secret no passo 3).
2. Project Settings > API: anote a **Project URL** e a **Publishable key** (`sb_publishable_...`).
   Nunca use a Secret key no app nem na Vercel.
3. No GitHub, em Settings > Secrets and variables > Actions, crie:

   | Secret | Onde pegar |
   | --- | --- |
   | `SUPABASE_ACCESS_TOKEN` | supabase.com > Account > Access Tokens > Generate |
   | `SUPABASE_PROJECT_ID` | Project Settings > General > Reference ID |
   | `SUPABASE_DB_PASSWORD` | a senha do passo 1 |
   | `SUPABASE_URL` | Project URL (usado pelo workflow que evita a pausa) |
   | `SUPABASE_PUBLISHABLE_KEY` | Publishable key |

4. Em Actions > "Aplicar migrações no Supabase" > Run workflow. Ele aplica `supabase/migrations/`
   no projeto. Depois disso roda sozinho sempre que uma migração nova entrar na `main`.

## 2. Vercel (uma vez)

1. Em [vercel.com](https://vercel.com) > Add New > Project > importe `skillswap983/code-paste`.
   Framework: Next.js (detectado). Não mude os comandos de build.
2. Environment Variables:

   | Variável | Ambientes | Valor |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview | Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Production, Preview | Publishable key |
   | `NEXT_PUBLIC_SITE_URL` | **só Production** | `https://SEU-APP.vercel.app` |

   Sem `NEXT_PUBLIC_SITE_URL` nos previews, o login volta para o próprio link do preview.
3. Deploy. O `vercel.json` coloca as funções em São Paulo (`gru1`), perto do banco.
4. Cada PR passa a ganhar um link de preview automático.

## 3. Login (Supabase > Authentication)

1. URL Configuration:
   - Site URL: `https://SEU-APP.vercel.app`
   - Redirect URLs: `https://SEU-APP.vercel.app/**`, `https://*-SEU-TIME.vercel.app/**` (previews)
     e `http://localhost:3000/**`.
2. **E-mail (obrigatório antes de chamar usuários reais):** o envio padrão do Supabase só entrega para
   os membros da equipe do projeto e com limite de poucos e-mails por hora. Para o link mágico chegar
   em qualquer pessoa, configure um SMTP gratuito em Authentication > Emails > SMTP Settings
   O projeto não tem domínio próprio; a escolha do provedor está com o SkSw (opções: Gmail do projeto com
   senha de app, ~500 e-mails/dia, ou Brevo grátis, 300/dia). O mesmo SMTP serve para os avisos do app.
3. Google (opcional): Providers > Google, com um OAuth Client do Google Cloud (grátis).

## 4. Conferir

- Abra o link da Vercel, entre com seu e-mail, confira que chegou o link e que você caiu no Início.
- Supabase > Table Editor > `point_transactions`: deve haver +100 de boas-vindas para você.

## Testes end-to-end

`npm run e2e:local` sobe um Supabase **local** no Docker, aplica as migrações do zero e roda o
Playwright num celular emulado (login por link mágico lido da caixa de e-mail local, fluxo de pontos,
PWA). O CI faz o mesmo em todo PR. Os testes nunca tocam no Supabase de produção.

## Custos e limites que importam

| Serviço | Limite grátis | O que fazer |
| --- | --- | --- |
| Supabase | Pausa após 7 dias sem uso; 500 MB de banco | O workflow `supabase-keepalive` faz uma leitura a cada 3 dias |
| Vercel Hobby | Uso não comercial; 100 GB de banda/mês | Suficiente para o teste com usuários |
| SMTP (Gmail ou Brevo) | ~500 ou 300 e-mails/dia | Um login = um e-mail |
