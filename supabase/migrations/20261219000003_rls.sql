-- SkillSwap: regras de acesso (Row Level Security).
-- Regra geral: leitura pública só do que aparece no catálogo; escrita só do que é seu;
-- pontos e agendamentos só mudam pelas funções do banco.

alter table public.profiles           enable row level security;
alter table public.categories         enable row level security;
alter table public.user_skills        enable row level security;
alter table public.lessons            enable row level security;
alter table public.lesson_slots       enable row level security;
alter table public.bookings           enable row level security;
alter table public.point_transactions enable row level security;
alter table public.reviews            enable row level security;
alter table public.conversations      enable row level security;
alter table public.messages           enable row level security;
alter table public.reports            enable row level security;
alter table public.user_blocks        enable row level security;

-- Perfis: qualquer usuário logado vê; cada um edita o próprio (exceto nível).
create policy "perfis visíveis para logados" on public.profiles
  for select to authenticated using (true);
create policy "editar o próprio perfil" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- account_level só muda pela função recompute_account_level.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, avatar_url, course, institution, city, bio, onboarded)
  on public.profiles to authenticated;

-- Categorias: leitura pública.
create policy "categorias públicas" on public.categories
  for select using (true);

-- Habilidades do perfil
create policy "habilidades visíveis para logados" on public.user_skills
  for select to authenticated using (true);
create policy "gerenciar as próprias habilidades" on public.user_skills
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Aulas: catálogo visível para logados; mentor gerencia as suas.
create policy "aulas visíveis para logados" on public.lessons
  for select to authenticated using (is_active or mentor_id = auth.uid());
create policy "mentor cria aulas" on public.lessons
  for insert to authenticated with check (mentor_id = auth.uid());
create policy "mentor edita aulas" on public.lessons
  for update to authenticated using (mentor_id = auth.uid()) with check (mentor_id = auth.uid());
create policy "mentor apaga aulas" on public.lessons
  for delete to authenticated using (mentor_id = auth.uid());

-- Horários: visíveis para logados; mentor gerencia os livres das suas aulas.
create policy "horários visíveis para logados" on public.lesson_slots
  for select to authenticated using (true);
create policy "mentor cria horários" on public.lesson_slots
  for insert to authenticated
  with check (not is_booked and exists (select 1 from public.lessons l where l.id = lesson_id and l.mentor_id = auth.uid()));
create policy "mentor apaga horários livres" on public.lesson_slots
  for delete to authenticated
  using (not is_booked and exists (select 1 from public.lessons l where l.id = lesson_id and l.mentor_id = auth.uid()));
revoke update on public.lesson_slots from authenticated, anon;

-- Agendamentos: só os dois envolvidos veem; escrita só via funções.
create policy "envolvidos veem o agendamento" on public.bookings
  for select to authenticated using (auth.uid() in (learner_id, mentor_id));
revoke insert, update, delete on public.bookings from authenticated, anon;

-- Extrato: cada um vê o seu; escrita só via funções.
create policy "ver o próprio extrato" on public.point_transactions
  for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.point_transactions from authenticated, anon;

-- Avaliações: públicas para logados; escrita via submit_review.
create policy "avaliações visíveis para logados" on public.reviews
  for select to authenticated using (true);
revoke insert, update, delete on public.reviews from authenticated, anon;

-- Conversas e mensagens: só participantes.
create policy "participantes veem a conversa" on public.conversations
  for select to authenticated using (auth.uid() in (user_a, user_b));
revoke insert, update, delete on public.conversations from authenticated, anon;

create policy "participantes leem mensagens" on public.messages
  for select to authenticated
  using (exists (select 1 from public.conversations c
                  where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));
create policy "participantes enviam mensagens" on public.messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (select 1 from public.conversations c
                 where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b))
    and not exists (select 1 from public.conversations c
                      join public.user_blocks ub
                        on (ub.blocker_id = c.user_a and ub.blocked_id = c.user_b)
                        or (ub.blocker_id = c.user_b and ub.blocked_id = c.user_a)
                     where c.id = conversation_id)
  );
-- Destinatário marca como lida.
create policy "destinatário marca lida" on public.messages
  for update to authenticated
  using (sender_id <> auth.uid()
         and exists (select 1 from public.conversations c
                      where c.id = conversation_id and auth.uid() in (c.user_a, c.user_b)));
revoke update on public.messages from authenticated;
grant update (read_at) on public.messages to authenticated;

-- Denúncias: cada um cria e vê as suas; a equipe lê pelo painel do Supabase.
create policy "criar denúncia" on public.reports
  for insert to authenticated with check (reporter_id = auth.uid());
create policy "ver as próprias denúncias" on public.reports
  for select to authenticated using (reporter_id = auth.uid());

-- Bloqueios
create policy "gerenciar os próprios bloqueios" on public.user_blocks
  for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- Chat em tempo real (publicação existe no Supabase; ignorada fora dele)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.messages;
    alter publication supabase_realtime add table public.conversations;
  end if;
end $$;
