-- SkillSwap: visões de leitura "prontas para a tela".
-- Objetivo: cada lista do app sai em UMA consulta, sem buscar mentor, nota,
-- categoria ou última mensagem em chamadas separadas.
-- Todas usam security_invoker: o RLS das tabelas continua valendo.

-- ---------------------------------------------------------------------------
-- Catálogo: aula ativa + mentor + nota + categoria + próximo horário livre.
-- Uso: buscar/início (filtros por category_slug, title ilike) e detalhe (id).
-- ---------------------------------------------------------------------------

create view public.lesson_catalog with (security_invoker = true) as
  select l.id,
         l.mentor_id,
         l.title,
         l.description,
         l.topics,
         l.category_id,
         l.level,
         l.price_points,
         l.duration_minutes,
         l.formats,
         l.created_at,
         p.full_name      as mentor_name,
         p.avatar_url     as mentor_avatar_url,
         p.account_level  as mentor_level,
         coalesce(r.avg_rating, 0)   as mentor_avg_rating,
         coalesce(r.review_count, 0) as mentor_review_count,
         c.slug           as category_slug,
         c.name           as category_name,
         c.icon           as category_icon,
         s.next_slot_at,
         coalesce(s.open_slots, 0)   as open_slots
    from public.lessons l
    join public.profiles p   on p.id = l.mentor_id
    join public.categories c on c.id = l.category_id
    left join lateral (
      select round(avg(rv.rating)::numeric, 2) as avg_rating,
             count(*)::integer                 as review_count
        from public.reviews rv
       where rv.mentor_id = l.mentor_id
    ) r on true
    left join lateral (
      select min(ls.starts_at)  as next_slot_at,
             count(*)::integer  as open_slots
        from public.lesson_slots ls
       where ls.lesson_id = l.id and not ls.is_booked and ls.starts_at > now()
    ) s on true
   where l.is_active;

-- meeting_url fica de fora de propósito: o link só aparece no agendamento.

-- ---------------------------------------------------------------------------
-- Lista de conversas: outra pessoa + última mensagem + não lidas.
-- Antes: 1 consulta por conversa para achar a última mensagem.
-- ---------------------------------------------------------------------------

create view public.conversation_list with (security_invoker = true) as
  select c.id,
         c.last_message_at,
         c.created_at,
         o.id          as other_id,
         o.full_name   as other_name,
         o.avatar_url  as other_avatar_url,
         lm.body       as last_body,
         lm.sender_id  as last_sender_id,
         lm.created_at as last_created_at,
         coalesce(u.unread, 0) as unread
    from public.conversations c
    join public.profiles o
      on o.id = case when c.user_a = auth.uid() then c.user_b else c.user_a end
    left join lateral (
      select m.body, m.sender_id, m.created_at
        from public.messages m
       where m.conversation_id = c.id
       order by m.created_at desc, m.id desc
       limit 1
    ) lm on true
    left join lateral (
      select count(*)::integer as unread
        from public.messages m
       where m.conversation_id = c.id
         and m.read_at is null
         and m.sender_id <> auth.uid()
    ) u on true
   where auth.uid() in (c.user_a, c.user_b);

-- Conta não lidas sem varrer a conversa inteira.
create index messages_unread_idx on public.messages (conversation_id) where read_at is null;

-- Só para quem está logado.
revoke all on public.lesson_catalog, public.conversation_list from public, anon;
grant select on public.lesson_catalog, public.conversation_list to authenticated;
