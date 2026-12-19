-- Testa o ciclo de pontos de ponta a ponta. Rode com:
--   npm run db:test   (precisa de um Postgres local; ver README)
-- Qualquer falha interrompe com erro.

\set ON_ERROR_STOP on
set client_min_messages = warning;

-- Usuários: ana (aprendiz), carlos (mentor), bia (terceira)
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@teste.dev',    '{"full_name":"Ana"}'),
  ('00000000-0000-0000-0000-00000000000c', 'carlos@teste.dev', '{"full_name":"Carlos"}'),
  ('00000000-0000-0000-0000-00000000000b', 'bia@teste.dev',    '{"full_name":"Bia"}');

create or replace function pg_temp.as_user(p uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', p::text, false);
  execute 'set role authenticated';
end $$;

create or replace function pg_temp.check(cond boolean, msg text) returns void language plpgsql as $$
begin
  if not cond then raise exception 'FALHOU: %', msg; end if;
  raise notice 'ok: %', msg;
end $$;

set client_min_messages = notice;

-- 1. Cadastro gera perfil + 100 pontos
select pg_temp.check((select count(*) from public.profiles) = 3, 'perfis criados no cadastro');
select pg_temp.check(public.balance_of('00000000-0000-0000-0000-00000000000a') = 100, 'bônus de 100 pontos');

-- 2. Mentor básico não publica aula intermediária
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
do $$ begin
  insert into public.lessons (mentor_id, title, category_id, level)
  values ('00000000-0000-0000-0000-00000000000c', 'Excel avançado', 1, 'intermediaria');
  raise exception 'FALHOU: deveria bloquear nível acima da conta';
exception when sqlstate 'P0001' then raise notice 'ok: nível da conta limita a aula';
end $$;

-- 3. Mentor publica aula básica (15 pts) com dois horários
insert into public.lessons (id, mentor_id, title, category_id, level, meeting_url, formats)
values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000c',
        'Inglês conversação', 3, 'basica', 'https://meet.google.com/abc-defg-hij', '{videochamada,chat}');
insert into public.lesson_slots (id, lesson_id, starts_at) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', now() + interval '1 day'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', now() + interval '2 days');
select pg_temp.check((select price_points from public.lessons where id = '10000000-0000-0000-0000-000000000001') = 15, 'preço 15 pela aula básica');

-- 4. Mentor não agenda a própria aula
do $$ begin
  perform public.book_slot('20000000-0000-0000-0000-000000000001');
  raise exception 'FALHOU: mentor agendou a própria aula';
exception when sqlstate 'P0001' then raise notice 'ok: mentor não agenda a própria aula';
end $$;

-- 5. Aprendiz não escreve no extrato direto
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin
  insert into public.point_transactions (user_id, amount, kind)
  values ('00000000-0000-0000-0000-00000000000a', 1000, 'pagamento');
  raise exception 'FALHOU: aprendiz escreveu no extrato';
exception when insufficient_privilege then raise notice 'ok: extrato protegido';
end $$;

-- 6. Aprendiz agenda: reserva 15
select public.book_slot('20000000-0000-0000-0000-000000000001', 'videochamada', 'Quero treinar entrevista') as b1 \gset
select pg_temp.check((select balance from public.user_balances where user_id = auth.uid()) = 85, 'reserva de 15 pontos');
select pg_temp.check((select meeting_url from public.bookings where id = :'b1') is not null, 'link do Meet copiado');
select pg_temp.check((select count(*) from public.conversations) = 1, 'conversa aberta com o mentor');

-- 7. Horário reservado não pode ser reservado de novo
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin
  perform public.book_slot('20000000-0000-0000-0000-000000000001');
  raise exception 'FALHOU: horário reservado duas vezes';
exception when sqlstate 'P0001' then raise notice 'ok: horário único';
end $$;
select pg_temp.check((select count(*) from public.bookings) = 0, 'terceiro não vê agendamento alheio');

-- 8. Cancelamento devolve pontos e libera o horário
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select public.cancel_booking(:'b1');
select pg_temp.check((select balance from public.user_balances where user_id = auth.uid()) = 100, 'cancelamento devolve 15');
reset role;
select pg_temp.check(not (select is_booked from public.lesson_slots where id = '20000000-0000-0000-0000-000000000001'), 'horário liberado');

-- 9. Nova reserva, aula acontece, os dois confirmam -> mentor recebe
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select public.book_slot('20000000-0000-0000-0000-000000000002') as b2 \gset
reset role;
update public.bookings set starts_at = now() - interval '1 hour' where id = :'b2'; -- simula o tempo passando
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.check(public.confirm_booking(:'b2') = 'agendada', 'aguarda a confirmação do mentor');
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.check(public.confirm_booking(:'b2') = 'concluida', 'aula concluída');
reset role;
select pg_temp.check(public.balance_of('00000000-0000-0000-0000-00000000000c') = 115, 'mentor recebeu 15');
select pg_temp.check(public.balance_of('00000000-0000-0000-0000-00000000000a') = 85, 'aprendiz pagou 15');

-- 10. Avaliação: só o aprendiz, uma vez
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select public.submit_review(:'b2', 5::smallint, 'Muito boa');
do $$ begin
  perform public.submit_review((select id from public.bookings where status = 'concluida'), 4::smallint, 'de novo');
  raise exception 'FALHOU: avaliou duas vezes';
exception when unique_violation then raise notice 'ok: uma avaliação por aula';
end $$;

-- 11. Usuário não muda o próprio nível
do $$ begin
  update public.profiles set account_level = 'avancado' where id = auth.uid();
  raise exception 'FALHOU: usuário mudou o próprio nível';
exception when insufficient_privilege then raise notice 'ok: nível protegido';
end $$;

-- 12. Chat entre participantes
insert into public.messages (conversation_id, sender_id, body)
select id, auth.uid(), 'Oi Carlos!' from public.conversations;
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.check((select count(*) from public.messages) = 0, 'terceiro não lê o chat');

-- 13. Nível sobe com horas e nota
reset role;
insert into public.lessons (mentor_id, title, category_id, level) values
  ('00000000-0000-0000-0000-00000000000c', 'Excel básico', 1, 'basica'),
  ('00000000-0000-0000-0000-00000000000c', 'Organização pessoal', 4, 'basica');
update public.bookings set duration_minutes = 300 where id = :'b2';
select pg_temp.check(public.recompute_account_level('00000000-0000-0000-0000-00000000000c') = 'intermediario', 'mentor sobe para intermediário');

-- 14. Saldo insuficiente
insert into public.lessons (id, mentor_id, title, category_id, level)
values ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000c', 'Excel intermediário', 1, 'intermediaria');
insert into public.lesson_slots (lesson_id, starts_at)
select '10000000-0000-0000-0000-000000000002', now() + (g || ' days')::interval + interval '3 hours' from generate_series(1, 4) g;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select public.book_slot(id) from public.lesson_slots
 where lesson_id = '10000000-0000-0000-0000-000000000002' order by starts_at limit 2;
select pg_temp.check((select balance from public.user_balances where user_id = auth.uid()) = 25, 'duas reservas de 30');
do $$ begin
  perform public.book_slot((select id from public.lesson_slots where not is_booked
                             and lesson_id = '10000000-0000-0000-0000-000000000002' limit 1));
  raise exception 'FALHOU: agendou sem saldo';
exception when sqlstate 'P0001' then raise notice 'ok: saldo insuficiente bloqueia';
end $$;


-- 15. Horário cancelado pode ser reservado de novo (slot 1 foi cancelado no passo 8)
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select public.book_slot('20000000-0000-0000-0000-000000000001') as b3 \gset
select pg_temp.check((select status from public.bookings where id = :'b3') = 'agendada', 'horário cancelado reservado de novo');

-- 16. Saldo: a visão mostra só a própria linha
select pg_temp.check((select count(*) from public.user_balances) = 1, 'user_balances só com o próprio saldo');

-- 17. Mentor: horário no passado e horário sobreposto são recusados
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
do $$ begin
  insert into public.lesson_slots (lesson_id, starts_at)
  values ('10000000-0000-0000-0000-000000000001', now() - interval '1 hour');
  raise exception 'FALHOU: aceitou horário no passado';
exception when sqlstate 'P0001' then raise notice 'ok: horário no passado recusado';
end $$;
do $$ begin
  -- a aula 2 já tem horário em now() + 1 dia + 3h (60 min); 30 min depois sobrepõe
  insert into public.lesson_slots (lesson_id, starts_at)
  select '10000000-0000-0000-0000-000000000001', starts_at + interval '30 minutes'
    from public.lesson_slots where lesson_id = '10000000-0000-0000-0000-000000000002'
   order by starts_at limit 1;
  raise exception 'FALHOU: aceitou horário sobreposto';
exception when sqlstate 'P0001' then raise notice 'ok: horário sobreposto recusado';
end $$;

-- 18. Aprendiz não agenda duas aulas no mesmo horário
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
insert into public.lessons (id, mentor_id, title, category_id, level)
values ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000b', 'Violão básico', 5, 'basica');
insert into public.lesson_slots (id, lesson_id, starts_at)
select '20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', starts_at + interval '30 minutes'
  from public.lesson_slots where lesson_id = '10000000-0000-0000-0000-000000000002'
 order by starts_at limit 1;
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin
  perform public.book_slot('20000000-0000-0000-0000-000000000003');
  raise exception 'FALHOU: aprendiz agendou duas aulas no mesmo horário';
exception when sqlstate 'P0001' then raise notice 'ok: conflito de horário do aprendiz';
end $$;

-- 19. Visitante sem login não lê estatísticas nem extrato
reset role;
set role anon;
do $$ begin
  perform 1 from public.mentor_stats;
  raise exception 'FALHOU: anon leu mentor_stats';
exception when insufficient_privilege then raise notice 'ok: mentor_stats só para logados';
end $$;
select pg_temp.check((select count(*) from public.point_transactions) = 0, 'anon não vê extrato');

-- 20. Conservação dos pontos: extrato + pontos em reserva = 100 por usuário
reset role;
select pg_temp.check(
  (select sum(amount) from public.point_transactions)
  + (select coalesce(sum(price_points), 0) from public.bookings where status = 'agendada')
  = 100 * (select count(*) from public.profiles),
  'nenhum ponto criado ou perdido');


-- 21. Fechamento automático 48h após o fim da aula
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
-- ana tem duas reservas abertas na aula 2 (30 pts cada); bia tem uma na aula 1 (b3)
select id as s1 from public.bookings where status = 'agendada' and learner_id = auth.uid() order by starts_at limit 1 \gset
select id as s2 from public.bookings where status = 'agendada' and learner_id = auth.uid() order by starts_at offset 1 limit 1 \gset
reset role;
update public.bookings set starts_at = now() - interval '3 days' where id in (:'s1', :'s2', :'b3');
-- s1: só o aprendiz confirmou; s2: ninguém confirmou; b3: mentor confirmou
update public.bookings set learner_confirmed_at = now() - interval '2 days' where id = :'s1';
update public.bookings set mentor_confirmed_at  = now() - interval '2 days' where id = :'b3';
select pg_temp.check(public.settle_stale_bookings() = 3, 'três aulas fechadas automaticamente');
select pg_temp.check((select status from public.bookings where id = :'s1') = 'concluida', 'aprendiz confirmou: concluída');
select pg_temp.check((select status from public.bookings where id = :'s2') = 'expirada', 'ninguém confirmou: expirada');
select pg_temp.check((select status from public.bookings where id = :'b3') = 'concluida', 'mentor confirmou: concluída');
select pg_temp.check(public.balance_of('00000000-0000-0000-0000-00000000000a') = 55, 'aprendiz recebeu de volta a expirada');
select pg_temp.check(public.settle_stale_bookings() = 0, 'rodar de novo não paga duas vezes');

-- aula recente (dentro das 48h) não é fechada
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select public.book_slot(id) as s4 from public.lesson_slots
 where lesson_id = '10000000-0000-0000-0000-000000000002' and not is_booked order by starts_at limit 1 \gset
reset role;
update public.bookings set starts_at = now() - interval '2 hours' where id = :'s4';
select pg_temp.check(public.settle_stale_bookings() = 0 and (select status from public.bookings where id = :'s4') = 'agendada', 'aula dentro das 48h continua aberta');

-- o app não chama o fechamento automático
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin
  perform public.settle_stale_bookings();
  raise exception 'FALHOU: usuário chamou settle_stale_bookings';
exception when insufficient_privilege then raise notice 'ok: fechamento automático só pelo agendador';
end $$;

-- conservação dos pontos continua valendo
reset role;
select pg_temp.check(
  (select sum(amount) from public.point_transactions)
  + (select coalesce(sum(price_points), 0) from public.bookings where status = 'agendada')
  = 100 * (select count(*) from public.profiles),
  'nenhum ponto criado ou perdido depois do fechamento automático');


-- 22. Visões de leitura: catálogo e lista de conversas numa consulta só
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.check(
  (select count(*) from public.lesson_catalog) = (select count(*) from public.lessons where is_active),
  'catálogo lista todas as aulas ativas');
select pg_temp.check(
  (select mentor_name = 'Carlos' and mentor_avg_rating = 5 and mentor_review_count = 1
          and category_slug = 'idiomas' and open_slots = 0
     from public.lesson_catalog where id = '10000000-0000-0000-0000-000000000001'),
  'catálogo traz mentor, nota, categoria e horários livres');
select pg_temp.check(
  (select open_slots = 1 and next_slot_at is not null
     from public.lesson_catalog where id = '10000000-0000-0000-0000-000000000002'),
  'catálogo traz o próximo horário livre');

-- ana conversa com carlos (mensagem do passo 12); carlos responde
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
insert into public.messages (conversation_id, sender_id, body)
select id, auth.uid(), 'Oi Ana, tudo certo!' from public.conversations
 where '00000000-0000-0000-0000-00000000000a' in (user_a, user_b);
select pg_temp.check(
  (select other_name = 'Ana' and unread = 1 and last_body = 'Oi Ana, tudo certo!'
     from public.conversation_list
    where other_id = '00000000-0000-0000-0000-00000000000a'),
  'conversas: outra pessoa, última mensagem e não lidas');
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.check(
  (select other_name = 'Carlos' and unread = 1 and last_sender_id = '00000000-0000-0000-0000-00000000000c'
     from public.conversation_list
    where other_id = '00000000-0000-0000-0000-00000000000c'),
  'conversas vistas pelo outro lado');
select pg_temp.check(
  (select count(*) from public.conversation_list) = (select count(*) from public.conversations),
  'conversas: só as próprias');

reset role;
set role anon;
do $$ begin
  perform 1 from public.lesson_catalog;
  raise exception 'FALHOU: anon leu o catálogo';
exception when insufficient_privilege then raise notice 'ok: catálogo só para logados';
end $$;


-- 23. Métricas da equipe: números batem e usuários não leem
reset role;
select pg_temp.check((select sum(cadastros) from metricas.funil_diario) = 3, 'funil: 3 cadastros');
select pg_temp.check(
  (select sum(agendamentos) from metricas.funil_diario) = (select count(*) from public.bookings),
  'funil: agendamentos batem');
select pg_temp.check(
  (select sum(concluidas) + sum(canceladas) + sum(faltas) + sum(expiradas) from metricas.funil_diario)
  = (select count(*) from public.bookings where closed_at is not null),
  'funil: encerramentos batem');
select pg_temp.check((select sum(usuarios) from metricas.retencao_semanal) = 3, 'retenção: 3 usuários na coorte');
-- atividade simulada 8 dias depois do cadastro conta como semana 1
update public.profiles set created_at = now() - interval '8 days'
 where id = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check(
  (select sum(ativos_semana_1) from metricas.retencao_semanal) >= 1,
  'retenção: atividade na semana seguinte conta');

select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin
  perform 1 from metricas.funil_diario;
  raise exception 'FALHOU: usuário leu métricas';
exception when insufficient_privilege then raise notice 'ok: métricas fechadas para usuários';
end $$;

reset role;
\echo 'TODOS OS TESTES PASSARAM'
