-- SkillSwap: esquema base do MVP
-- Dono: Fundação. Outras frentes alteram o banco só por novas migrações descritas no PR.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------------

-- Nível da conta do mentor: define quais aulas ele pode oferecer.
create type public.account_level as enum ('basico', 'intermediario', 'avancado');

-- Nível da aula: define o preço (15, 30, 50 pontos).
create type public.lesson_level as enum ('basica', 'intermediaria', 'avancada');

create type public.lesson_format as enum ('videochamada', 'chat');

create type public.skill_kind as enum ('ensina', 'aprende');

create type public.booking_status as enum (
  'agendada',          -- pontos reservados, aula ainda não aconteceu
  'concluida',         -- aula confirmada, mentor recebeu
  'cancelada',         -- cancelada antes do horário, aprendiz recebeu de volta
  'faltou_aprendiz',   -- mentor recebe os pontos
  'faltou_mentor'      -- aprendiz recebe os pontos de volta
);

create type public.point_kind as enum (
  'bonus_boas_vindas', -- +100 no cadastro
  'reserva',           -- -preço ao agendar (aprendiz)
  'estorno',           -- +preço de volta (aprendiz)
  'pagamento'          -- +preço ao concluir (mentor)
);

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '',
  avatar_url    text,
  course        text,
  institution   text,
  city          text,
  bio           text,
  account_level public.account_level not null default 'basico',
  onboarded     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.categories (
  id    smallint primary key,
  slug  text not null unique,
  name  text not null,
  icon  text not null -- nome do ícone lucide-react
);

create table public.user_skills (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  kind        public.skill_kind not null,
  name        text not null check (char_length(name) between 2 and 60),
  category_id smallint references public.categories (id),
  created_at  timestamptz not null default now(),
  unique (user_id, kind, name)
);

create table public.lessons (
  id               uuid primary key default gen_random_uuid(),
  mentor_id        uuid not null references public.profiles (id) on delete cascade,
  title            text not null check (char_length(title) between 4 and 100),
  description      text not null default '',
  topics           text[] not null default '{}', -- "o que você vai aprender"
  category_id      smallint not null references public.categories (id),
  level            public.lesson_level not null default 'basica',
  price_points     integer generated always as (
                     case level when 'basica' then 15 when 'intermediaria' then 30 else 50 end
                   ) stored,
  duration_minutes integer not null default 60 check (duration_minutes in (30, 60, 90, 120)),
  formats          public.lesson_format[] not null default '{videochamada}'
                     check (cardinality(formats) > 0),
  meeting_url      text, -- link padrão do Meet/Jitsi do mentor
  is_active        boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index lessons_category_idx on public.lessons (category_id) where is_active;
create index lessons_mentor_idx on public.lessons (mentor_id);

-- Horários livres oferecidos pelo mentor para uma aula.
create table public.lesson_slots (
  id         uuid primary key default gen_random_uuid(),
  lesson_id  uuid not null references public.lessons (id) on delete cascade,
  starts_at  timestamptz not null,
  is_booked  boolean not null default false,
  created_at timestamptz not null default now(),
  unique (lesson_id, starts_at)
);

create index lesson_slots_open_idx on public.lesson_slots (lesson_id, starts_at) where not is_booked;

create table public.bookings (
  id                   uuid primary key default gen_random_uuid(),
  lesson_id            uuid not null references public.lessons (id),
  slot_id              uuid not null unique references public.lesson_slots (id),
  learner_id           uuid not null references public.profiles (id),
  mentor_id            uuid not null references public.profiles (id),
  starts_at            timestamptz not null,
  duration_minutes     integer not null,
  price_points         integer not null check (price_points > 0),
  format               public.lesson_format not null,
  meeting_url          text,
  questions            text not null default '', -- "dúvidas específicas"
  status               public.booking_status not null default 'agendada',
  learner_confirmed_at timestamptz,
  mentor_confirmed_at  timestamptz,
  closed_at            timestamptz,
  created_at           timestamptz not null default now(),
  check (learner_id <> mentor_id)
);

create index bookings_learner_idx on public.bookings (learner_id, starts_at desc);
create index bookings_mentor_idx on public.bookings (mentor_id, starts_at desc);

-- Extrato de pontos. O saldo é sempre a soma deste extrato.
-- Só funções do banco escrevem aqui (ver RLS).
create table public.point_transactions (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  amount     integer not null check (amount <> 0),
  kind       public.point_kind not null,
  booking_id uuid references public.bookings (id),
  created_at timestamptz not null default now()
);

create index point_transactions_user_idx on public.point_transactions (user_id, created_at desc);

-- Garante no máximo uma movimentação de cada tipo por aula e usuário.
create unique index point_transactions_once_idx
  on public.point_transactions (user_id, booking_id, kind) where booking_id is not null;
create unique index point_transactions_bonus_once_idx
  on public.point_transactions (user_id) where kind = 'bonus_boas_vindas';

create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null unique references public.bookings (id),
  reviewer_id uuid not null references public.profiles (id),
  mentor_id   uuid not null references public.profiles (id),
  rating      smallint not null check (rating between 1 and 5),
  comment     text not null default '' check (char_length(comment) <= 500),
  created_at  timestamptz not null default now()
);

create index reviews_mentor_idx on public.reviews (mentor_id);

-- Conversa 1:1. user_a < user_b para não duplicar o par.
create table public.conversations (
  id              uuid primary key default gen_random_uuid(),
  user_a          uuid not null references public.profiles (id) on delete cascade,
  user_b          uuid not null references public.profiles (id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  check (user_a < user_b),
  unique (user_a, user_b)
);

create table public.messages (
  id              bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id       uuid not null references public.profiles (id) on delete cascade,
  body            text not null check (char_length(body) between 1 and 2000),
  read_at         timestamptz,
  created_at      timestamptz not null default now()
);

create index messages_conversation_idx on public.messages (conversation_id, created_at);

create table public.reports (
  id               uuid primary key default gen_random_uuid(),
  reporter_id      uuid not null references public.profiles (id) on delete cascade,
  reported_user_id uuid references public.profiles (id) on delete set null,
  booking_id       uuid references public.bookings (id),
  reason           text not null check (char_length(reason) between 5 and 1000),
  created_at       timestamptz not null default now()
);

create table public.user_blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);

-- ---------------------------------------------------------------------------
-- Visões de leitura
-- ---------------------------------------------------------------------------

create view public.user_balances with (security_invoker = true) as
  select p.id as user_id,
         coalesce(sum(t.amount), 0)::integer as balance
    from public.profiles p
    left join public.point_transactions t on t.user_id = p.id
   group by p.id;

-- Sem security_invoker de propósito: expõe só números agregados de cada mentor,
-- calculados sobre agendamentos que o usuário comum não pode ler linha a linha.
create view public.mentor_stats as
  select p.id as mentor_id,
         coalesce((select round(avg(r.rating)::numeric, 2) from public.reviews r where r.mentor_id = p.id), 0) as avg_rating,
         (select count(*) from public.reviews r where r.mentor_id = p.id)::integer as review_count,
         (select count(*) from public.bookings b where b.mentor_id = p.id and b.status = 'concluida')::integer as lessons_taught,
         (select coalesce(sum(b.duration_minutes), 0) from public.bookings b
           where b.mentor_id = p.id and b.status = 'concluida')::integer as minutes_taught,
         (select count(distinct b.learner_id) from public.bookings b
           where b.mentor_id = p.id and b.status = 'concluida')::integer as learners_count,
         (select count(*) from public.lessons l where l.mentor_id = p.id and l.is_active)::integer as lessons_published
    from public.profiles p;

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger lessons_touch before update on public.lessons
  for each row execute function public.touch_updated_at();
