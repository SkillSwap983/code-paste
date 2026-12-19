-- Fechamento automático de aulas não resolvidas (aprovado pelo SkSw em 19/12/2026).
-- 48h depois do FIM da aula, se o agendamento ainda está 'agendada':
--   alguém confirmou que a aula aconteceu -> 'concluida' (mentor recebe)
--   ninguém confirmou                      -> 'expirada'  (aprendiz recebe de volta)
-- Roda a cada 30 min pelo pg_cron (grátis no Supabase).

create or replace function public._close_booking(p_booking public.bookings, p_status public.booking_status)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set status = p_status, closed_at = now() where id = p_booking.id;

  if p_status in ('concluida', 'faltou_aprendiz') then
    insert into public.point_transactions (user_id, amount, kind, booking_id)
    values (p_booking.mentor_id, p_booking.price_points, 'pagamento', p_booking.id);
    perform public.recompute_account_level(p_booking.mentor_id);
  elsif p_status in ('cancelada', 'faltou_mentor', 'expirada') then
    insert into public.point_transactions (user_id, amount, kind, booking_id)
    values (p_booking.learner_id, p_booking.price_points, 'estorno', p_booking.id);
  end if;

  if p_status = 'cancelada' then
    update public.lesson_slots set is_booked = false where id = p_booking.slot_id;
  end if;
end $$;

revoke all on function public._close_booking(public.bookings, public.booking_status) from public, anon, authenticated;

create function public.settle_stale_bookings(p_grace interval default interval '48 hours')
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  b public.bookings;
  n integer := 0;
begin
  for b in
    select * from public.bookings
     where status = 'agendada'
       and starts_at + make_interval(mins => duration_minutes) + p_grace <= now()
     order by starts_at
     for update skip locked
  loop
    if b.learner_confirmed_at is not null or b.mentor_confirmed_at is not null then
      perform public._close_booking(b, 'concluida');
    else
      perform public._close_booking(b, 'expirada');
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;

revoke execute on function public.settle_stale_bookings(interval) from public, anon, authenticated;

-- Agenda no pg_cron quando existir (Supabase). Num Postgres comum (testes) é ignorado.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('settle-stale-bookings', '*/30 * * * *',
                          'select public.settle_stale_bookings()');
  end if;
end $$;
