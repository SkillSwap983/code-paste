-- SkillSwap: correções e reforços do banco (thread de Banco de dados).
-- Nada aqui muda a arquitetura aprovada; são correções de regra e de segurança.

-- ---------------------------------------------------------------------------
-- 1. Horário cancelado pode ser reservado de novo
--    Antes: bookings.slot_id era unique, então depois de um cancelamento o
--    horário aparecia livre mas a nova reserva falhava.
--    Agora: só um agendamento NÃO cancelado por horário.
-- ---------------------------------------------------------------------------

alter table public.bookings drop constraint bookings_slot_id_key;
create unique index bookings_slot_active_idx
  on public.bookings (slot_id) where status <> 'cancelada';

-- ---------------------------------------------------------------------------
-- 2. Saldo: a visão mostra só a linha do próprio usuário
--    (antes listava todos os perfis com saldo 0, o que confunde o app)
-- ---------------------------------------------------------------------------

create or replace view public.user_balances with (security_invoker = true) as
  select p.id as user_id,
         coalesce(sum(t.amount), 0)::integer as balance
    from public.profiles p
    left join public.point_transactions t on t.user_id = p.id
   where p.id = auth.uid()
   group by p.id;

-- Estatísticas de mentor: só para quem está logado.
revoke all on public.mentor_stats from public, anon;
grant select on public.mentor_stats to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Horários do mentor: no futuro e sem sobreposição entre as aulas dele
-- ---------------------------------------------------------------------------

create function public.check_lesson_slot() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_mentor   uuid;
  v_duration integer;
begin
  if new.starts_at <= now() then
    raise exception 'Escolha um horário no futuro' using errcode = 'P0001';
  end if;

  select mentor_id, duration_minutes into v_mentor, v_duration
    from public.lessons where id = new.lesson_id;

  if exists (
    select 1
      from public.lesson_slots s
      join public.lessons l on l.id = s.lesson_id
     where l.mentor_id = v_mentor
       and s.id <> new.id
       and tstzrange(s.starts_at, s.starts_at + make_interval(mins => l.duration_minutes))
        && tstzrange(new.starts_at, new.starts_at + make_interval(mins => v_duration))
  ) then
    raise exception 'Você já tem outro horário nesse período' using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger lesson_slots_check
  before insert on public.lesson_slots
  for each row execute function public.check_lesson_slot();

-- ---------------------------------------------------------------------------
-- 4. Agendar: o aprendiz não pode ter duas aulas no mesmo horário
--    (mesma função de antes + a checagem de conflito)
-- ---------------------------------------------------------------------------

create or replace function public.book_slot(
  p_slot_id   uuid,
  p_format    public.lesson_format default 'videochamada',
  p_questions text default ''
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid     uuid := auth.uid();
  v_slot    public.lesson_slots;
  v_lesson  public.lessons;
  v_booking uuid;
begin
  if v_uid is null then
    raise exception 'Faça login para agendar' using errcode = '28000';
  end if;

  select * into v_slot from public.lesson_slots where id = p_slot_id for update;
  if not found then
    raise exception 'Horário não encontrado' using errcode = 'P0002';
  end if;
  if v_slot.is_booked then
    raise exception 'Este horário já foi reservado' using errcode = 'P0001';
  end if;
  if v_slot.starts_at <= now() then
    raise exception 'Este horário já passou' using errcode = 'P0001';
  end if;

  select * into v_lesson from public.lessons where id = v_slot.lesson_id;
  if not v_lesson.is_active then
    raise exception 'Esta aula não está mais disponível' using errcode = 'P0001';
  end if;
  if v_lesson.mentor_id = v_uid then
    raise exception 'Você não pode agendar a própria aula' using errcode = 'P0001';
  end if;
  if not (p_format = any (v_lesson.formats)) then
    raise exception 'Formato não oferecido nesta aula' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.user_blocks
              where (blocker_id = v_lesson.mentor_id and blocked_id = v_uid)
                 or (blocker_id = v_uid and blocked_id = v_lesson.mentor_id)) then
    raise exception 'Não é possível agendar com este usuário' using errcode = 'P0001';
  end if;

  -- trava o extrato do aprendiz para evitar gastar o mesmo saldo duas vezes
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));

  if exists (
    select 1 from public.bookings b
     where v_uid in (b.learner_id, b.mentor_id)
       and b.status = 'agendada'
       and tstzrange(b.starts_at, b.starts_at + make_interval(mins => b.duration_minutes))
        && tstzrange(v_slot.starts_at, v_slot.starts_at + make_interval(mins => v_lesson.duration_minutes))
  ) then
    raise exception 'Você já tem uma aula nesse horário' using errcode = 'P0001';
  end if;

  if public.balance_of(v_uid) < v_lesson.price_points then
    raise exception 'Saldo insuficiente: esta aula custa % pontos', v_lesson.price_points
      using errcode = 'P0001';
  end if;

  update public.lesson_slots set is_booked = true where id = p_slot_id;

  insert into public.bookings (lesson_id, slot_id, learner_id, mentor_id, starts_at,
                               duration_minutes, price_points, format, meeting_url, questions)
  values (v_lesson.id, p_slot_id, v_uid, v_lesson.mentor_id, v_slot.starts_at,
          v_lesson.duration_minutes, v_lesson.price_points, p_format,
          case when p_format = 'videochamada' then v_lesson.meeting_url end,
          coalesce(p_questions, ''))
  returning id into v_booking;

  insert into public.point_transactions (user_id, amount, kind, booking_id)
  values (v_uid, -v_lesson.price_points, 'reserva', v_booking);

  perform public.ensure_conversation(v_uid, v_lesson.mentor_id);

  return v_booking;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Índices para as regras de acesso (RLS) e listas do app
-- ---------------------------------------------------------------------------

create index if not exists conversations_user_b_idx on public.conversations (user_b);
create index if not exists bookings_lesson_idx on public.bookings (lesson_id);
create index if not exists point_transactions_booking_idx
  on public.point_transactions (booking_id) where booking_id is not null;
create index if not exists messages_sender_idx on public.messages (sender_id);
create index if not exists reports_reporter_idx on public.reports (reporter_id);
create index if not exists user_skills_user_idx on public.user_skills (user_id);

-- ---------------------------------------------------------------------------
-- 6. search_path fixo em todas as funções (aviso do Supabase Security Advisor)
-- ---------------------------------------------------------------------------

alter function public.touch_updated_at() set search_path = '';
alter function public.level_rank_account(public.account_level) set search_path = '';
alter function public.level_rank_lesson(public.lesson_level) set search_path = '';

-- Funções internas não são chamáveis pela API
revoke execute on function public.check_lesson_slot() from public, anon, authenticated;
