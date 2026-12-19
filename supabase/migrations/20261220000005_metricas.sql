-- SkillSwap: métricas para a equipe (decisão B8 do docs/BACKEND.md, aprovada pelo SkSw).
-- Ficam no schema "metricas", que a API do Supabase NÃO expõe: o app e os usuários
-- não leem. A equipe consulta no painel do Supabase (SQL Editor ou Table Editor):
--   select * from metricas.funil_diario order by dia desc;
--   select * from metricas.retencao_semanal order by semana_cadastro desc;
-- Datas no fuso de São Paulo. Só números agregados, nenhum dado pessoal.

create schema if not exists metricas;
revoke all on schema metricas from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Funil por dia
--   cadastros            perfis criados no dia
--   onboarding_completo  dos cadastros do dia, quantos já completaram o cadastro
--   aulas_publicadas     aulas criadas no dia
--   agendamentos         reservas feitas no dia
--   concluidas/canceladas/faltas/expiradas  agendamentos encerrados no dia, por desfecho
--   nota_media           média das avaliações feitas no dia
-- ---------------------------------------------------------------------------

create view metricas.funil_diario as
with eventos as (
  select (created_at at time zone 'America/Sao_Paulo')::date as dia,
         1 as cadastros, onboarded::int as onboarding_completo,
         0 as aulas_publicadas, 0 as agendamentos,
         0 as concluidas, 0 as canceladas, 0 as faltas, 0 as expiradas,
         null::smallint as nota
    from public.profiles
  union all
  select (created_at at time zone 'America/Sao_Paulo')::date, 0, 0, 1, 0, 0, 0, 0, 0, null
    from public.lessons
  union all
  select (created_at at time zone 'America/Sao_Paulo')::date, 0, 0, 0, 1, 0, 0, 0, 0, null
    from public.bookings
  union all
  select (closed_at at time zone 'America/Sao_Paulo')::date, 0, 0, 0, 0,
         (status = 'concluida')::int,
         (status = 'cancelada')::int,
         (status in ('faltou_aprendiz', 'faltou_mentor'))::int,
         (status = 'expirada')::int,
         null
    from public.bookings
   where closed_at is not null
  union all
  select (created_at at time zone 'America/Sao_Paulo')::date, 0, 0, 0, 0, 0, 0, 0, 0, rating
    from public.reviews
)
select dia,
       sum(cadastros)::integer           as cadastros,
       sum(onboarding_completo)::integer as onboarding_completo,
       sum(aulas_publicadas)::integer    as aulas_publicadas,
       sum(agendamentos)::integer        as agendamentos,
       sum(concluidas)::integer          as concluidas,
       sum(canceladas)::integer          as canceladas,
       sum(faltas)::integer              as faltas,
       sum(expiradas)::integer           as expiradas,
       round(avg(nota)::numeric, 2)      as nota_media
  from eventos
 group by dia;

-- ---------------------------------------------------------------------------
-- Retenção semanal por coorte de cadastro
--   semana_cadastro  segunda-feira da semana em que a pessoa se cadastrou
--   usuarios         cadastros naquela semana
--   ativos_semana_N  quantos deles estiveram ativos N semanas depois
--   ativo = agendou uma aula, deu uma aula concluída ou mandou mensagem
-- ---------------------------------------------------------------------------

create view metricas.retencao_semanal as
with atividade as (
  select learner_id as user_id, created_at as quando from public.bookings
  union all
  select mentor_id, closed_at from public.bookings where status = 'concluida'
  union all
  select sender_id, created_at from public.messages
),
coorte as (
  select id as user_id,
         date_trunc('week', created_at at time zone 'America/Sao_Paulo')::date as semana_cadastro
    from public.profiles
),
semanas_ativas as (
  select distinct c.user_id, c.semana_cadastro,
         ((date_trunc('week', a.quando at time zone 'America/Sao_Paulo')::date - c.semana_cadastro) / 7) as semana
    from coorte c
    join atividade a on a.user_id = c.user_id
)
select c.semana_cadastro,
       count(distinct c.user_id)::integer as usuarios,
       count(distinct s.user_id) filter (where s.semana = 1)::integer as ativos_semana_1,
       count(distinct s.user_id) filter (where s.semana = 2)::integer as ativos_semana_2,
       count(distinct s.user_id) filter (where s.semana = 3)::integer as ativos_semana_3,
       count(distinct s.user_id) filter (where s.semana = 4)::integer as ativos_semana_4
  from coorte c
  left join semanas_ativas s on s.user_id = c.user_id
 group by c.semana_cadastro;

revoke all on all tables in schema metricas from public, anon, authenticated;

-- service_role (chave secreta, só no servidor) pode ler, se um dia o backend precisar.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant usage on schema metricas to service_role;
    grant select on all tables in schema metricas to service_role;
  end if;
end $$;
