-- SkillSwap: lógica de pontos, agendamento e nível da conta.
-- Dono: Frente C (Agendamento e pontos). Todas rodam como security definer
-- e conferem auth.uid(); o app nunca escreve pontos direto.

-- ---------------------------------------------------------------------------
-- Cadastro: cria o perfil e dá 100 pontos de boas-vindas
-- ---------------------------------------------------------------------------

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  insert into public.point_transactions (user_id, amount, kind)
  values (new.id, 100, 'bonus_boas_vindas')
  on conflict do nothing;

  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Ajudantes
-- ---------------------------------------------------------------------------

create function public.balance_of(p_user uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(sum(amount), 0)::integer from public.point_transactions where user_id = p_user;
$$;

create function public.level_rank_account(l public.account_level) returns int
language sql immutable as $$
  select case l when 'basico' then 1 when 'intermediario' then 2 else 3 end;
$$;

create function public.level_rank_lesson(l public.lesson_level) returns int
language sql immutable as $$
  select case l when 'basica' then 1 when 'intermediaria' then 2 else 3 end;
$$;

-- Abre (ou reaproveita) a conversa 1:1 entre dois usuários.
create function public.ensure_conversation(p_a uuid, p_b uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  insert into public.conversations (user_a, user_b)
  values (least(p_a, p_b), greatest(p_a, p_b))
  on conflict (user_a, user_b) do update set user_a = excluded.user_a
  returning id into v_id;
  return v_id;
end $$;

-- ---------------------------------------------------------------------------
-- Nível da conta
-- Regra inicial (ajustável): Intermediário = 5h dadas + 3 aulas publicadas + nota >= 4.0
--                            Avançado     = 20h dadas + 6 aulas publicadas + nota >= 4.5
-- O nível só sobe, nunca desce.
-- ---------------------------------------------------------------------------

create function public.recompute_account_level(p_user uuid) returns public.account_level
language plpgsql security definer set search_path = '' as $$
declare
  s record;
  v_new public.account_level := 'basico';
  v_cur public.account_level;
begin
  select * into s from public.mentor_stats where mentor_id = p_user;
  select account_level into v_cur from public.profiles where id = p_user;

  if s.minutes_taught >= 20 * 60 and s.lessons_published >= 6 and s.avg_rating >= 4.5 then
    v_new := 'avancado';
  elsif s.minutes_taught >= 5 * 60 and s.lessons_published >= 3 and s.avg_rating >= 4.0 then
    v_new := 'intermediario';
  end if;

  if public.level_rank_account(v_new) > public.level_rank_account(v_cur) then
    update public.profiles set account_level = v_new where id = p_user;
    return v_new;
  end if;
  return v_cur;
end $$;

-- O mentor só publica aulas até o nível da própria conta.
create function public.check_lesson_level() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_level public.account_level;
begin
  select account_level into v_level from public.profiles where id = new.mentor_id;
  if public.level_rank_lesson(new.level) > public.level_rank_account(v_level) then
    raise exception 'Seu nível de conta (%) ainda não permite aulas de nível %', v_level, new.level
      using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger lessons_check_level
  before insert or update of level, mentor_id on public.lessons
  for each row execute function public.check_lesson_level();

-- ---------------------------------------------------------------------------
-- Agendar: reserva os pontos do aprendiz e ocupa o horário
-- ---------------------------------------------------------------------------

create function public.book_slot(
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
-- Fechamentos internos
-- ---------------------------------------------------------------------------

create function public._close_booking(p_booking public.bookings, p_status public.booking_status)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set status = p_status, closed_at = now() where id = p_booking.id;

  if p_status in ('concluida', 'faltou_aprendiz') then
    insert into public.point_transactions (user_id, amount, kind, booking_id)
    values (p_booking.mentor_id, p_booking.price_points, 'pagamento', p_booking.id);
    perform public.recompute_account_level(p_booking.mentor_id);
  elsif p_status in ('cancelada', 'faltou_mentor') then
    insert into public.point_transactions (user_id, amount, kind, booking_id)
    values (p_booking.learner_id, p_booking.price_points, 'estorno', p_booking.id);
  end if;

  if p_status = 'cancelada' then
    update public.lesson_slots set is_booked = false where id = p_booking.slot_id;
  end if;
end $$;

revoke all on function public._close_booking(public.bookings, public.booking_status) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Cancelar (qualquer um dos dois, antes do horário): pontos voltam ao aprendiz
-- ---------------------------------------------------------------------------

create function public.cancel_booking(p_booking_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  b public.bookings;
begin
  select * into b from public.bookings where id = p_booking_id for update;
  if not found or v_uid not in (b.learner_id, b.mentor_id) then
    raise exception 'Agendamento não encontrado' using errcode = 'P0002';
  end if;
  if b.status <> 'agendada' then
    raise exception 'Este agendamento já foi encerrado' using errcode = 'P0001';
  end if;
  if b.starts_at <= now() then
    raise exception 'A aula já começou; use "aula realizada" ou "falta"' using errcode = 'P0001';
  end if;
  perform public._close_booking(b, 'cancelada');
end $$;

-- ---------------------------------------------------------------------------
-- Confirmar que a aula aconteceu. Quando os dois confirmam, o mentor recebe.
-- ---------------------------------------------------------------------------

create function public.confirm_booking(p_booking_id uuid) returns public.booking_status
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  b public.bookings;
begin
  select * into b from public.bookings where id = p_booking_id for update;
  if not found or v_uid not in (b.learner_id, b.mentor_id) then
    raise exception 'Agendamento não encontrado' using errcode = 'P0002';
  end if;
  if b.status <> 'agendada' then
    raise exception 'Este agendamento já foi encerrado' using errcode = 'P0001';
  end if;
  if b.starts_at > now() then
    raise exception 'A aula ainda não começou' using errcode = 'P0001';
  end if;

  if v_uid = b.learner_id then
    update public.bookings set learner_confirmed_at = coalesce(learner_confirmed_at, now())
     where id = b.id returning * into b;
  else
    update public.bookings set mentor_confirmed_at = coalesce(mentor_confirmed_at, now())
     where id = b.id returning * into b;
  end if;

  if b.learner_confirmed_at is not null and b.mentor_confirmed_at is not null then
    perform public._close_booking(b, 'concluida');
    return 'concluida';
  end if;
  return 'agendada';
end $$;

-- ---------------------------------------------------------------------------
-- Registrar falta da outra parte (depois do horário de início)
--   mentor informa falta do aprendiz  -> mentor recebe
--   aprendiz informa falta do mentor  -> aprendiz recebe de volta
-- Só vale se a outra parte ainda não confirmou a aula.
-- ---------------------------------------------------------------------------

create function public.report_no_show(p_booking_id uuid) returns public.booking_status
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  b public.bookings;
  v_status public.booking_status;
begin
  select * into b from public.bookings where id = p_booking_id for update;
  if not found or v_uid not in (b.learner_id, b.mentor_id) then
    raise exception 'Agendamento não encontrado' using errcode = 'P0002';
  end if;
  if b.status <> 'agendada' then
    raise exception 'Este agendamento já foi encerrado' using errcode = 'P0001';
  end if;
  if b.starts_at + interval '10 minutes' > now() then
    raise exception 'Espere 10 minutos após o início para registrar falta' using errcode = 'P0001';
  end if;

  if v_uid = b.mentor_id then
    if b.learner_confirmed_at is not null then
      raise exception 'O aprendiz já confirmou a aula' using errcode = 'P0001';
    end if;
    v_status := 'faltou_aprendiz';
  else
    if b.mentor_confirmed_at is not null then
      raise exception 'O mentor já confirmou a aula' using errcode = 'P0001';
    end if;
    v_status := 'faltou_mentor';
  end if;

  perform public._close_booking(b, v_status);
  return v_status;
end $$;

-- ---------------------------------------------------------------------------
-- Avaliação: só o aprendiz, só de aula concluída, uma vez.
-- ---------------------------------------------------------------------------

create function public.submit_review(p_booking_id uuid, p_rating smallint, p_comment text default '')
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  b public.bookings;
  v_id uuid;
begin
  select * into b from public.bookings where id = p_booking_id;
  if not found or b.learner_id <> v_uid then
    raise exception 'Agendamento não encontrado' using errcode = 'P0002';
  end if;
  if b.status <> 'concluida' then
    raise exception 'Só é possível avaliar aulas concluídas' using errcode = 'P0001';
  end if;

  insert into public.reviews (booking_id, reviewer_id, mentor_id, rating, comment)
  values (b.id, v_uid, b.mentor_id, p_rating, coalesce(p_comment, ''))
  returning id into v_id;

  perform public.recompute_account_level(b.mentor_id);
  return v_id;
end $$;

-- ---------------------------------------------------------------------------
-- Chat: atualiza a ordenação da lista de conversas
-- ---------------------------------------------------------------------------

create function public.touch_conversation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end $$;

create trigger messages_touch_conversation
  after insert on public.messages
  for each row execute function public.touch_conversation();

-- Permissões de execução para o app
-- (o Supabase dá execute a anon/authenticated por padrão; aqui fechamos o que é interno)
revoke execute on function public.recompute_account_level(uuid) from public, anon, authenticated;
revoke execute on function public.ensure_conversation(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.balance_of(uuid) from public, anon, authenticated;
revoke execute on function public.book_slot(uuid, public.lesson_format, text) from public, anon;
revoke execute on function public.cancel_booking(uuid) from public, anon;
revoke execute on function public.confirm_booking(uuid) from public, anon;
revoke execute on function public.report_no_show(uuid) from public, anon;
revoke execute on function public.submit_review(uuid, smallint, text) from public, anon;
grant execute on function public.book_slot(uuid, public.lesson_format, text) to authenticated;
grant execute on function public.cancel_booking(uuid) to authenticated;
grant execute on function public.confirm_booking(uuid) to authenticated;
grant execute on function public.report_no_show(uuid) to authenticated;
grant execute on function public.submit_review(uuid, smallint, text) to authenticated;
