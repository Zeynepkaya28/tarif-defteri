-- Tarif Defteri: mevcut şemaya EK değişiklikler (tablolar yeniden oluşturulmaz)

-- 1) Çoklu fotoğraf: photo_path kapak olarak kalır, photo_paths tüm fotoğraflar
alter table public.recipes
  add column if not exists photo_paths text[] not null default '{}'::text[];

alter table public.recipes
  drop constraint if exists recipes_photo_paths_max;
alter table public.recipes
  add constraint recipes_photo_paths_max check (cardinality(photo_paths) <= 8);

-- 2) Beğeni gizliliği: kimin beğendiği API'den de okunamasın.
--    Kullanıcı yalnızca kendi beğeni satırlarını görür; sayılar
--    security definer fonksiyonla, sadece toplam olarak döner.
drop policy if exists "Beğeni görüntüleme" on public.likes;
create policy "Kendi beğenilerimi görürüm" on public.likes
  for select using (user_id = (select auth.uid()));

create or replace function public.recipe_like_count(rid uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)
  from public.likes l
  join public.recipes r on r.id = l.recipe_id
  where l.recipe_id = rid
    and (r.is_public or r.author_id = (select auth.uid()));
$$;

revoke all on function public.recipe_like_count(uuid) from public;
grant execute on function public.recipe_like_count(uuid) to anon, authenticated;

create or replace view public.explore_recipes
with (security_invoker = true) as
select r.id,
       r.author_id,
       r.title,
       r.description,
       r.ingredients,
       r.steps,
       r.prep_minutes,
       r.servings,
       r.category,
       r.photo_path,
       r.is_public,
       r.created_at,
       r.updated_at,
       p.username,
       p.avatar_url,
       public.recipe_like_count(r.id) as like_count,
       r.photo_paths,
       p.display_name
from public.recipes r
join public.profiles p on p.id = r.author_id
where r.is_public;

-- Beğen + deftere ekle / ikisini birden geri al (tek işlem, RLS geçerli)
create or replace function public.toggle_like(rid uuid)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  now_liked boolean;
begin
  if uid is null then
    raise exception 'Giriş gerekli' using errcode = '28000';
  end if;

  if exists (select 1 from public.likes where user_id = uid and recipe_id = rid) then
    delete from public.likes where user_id = uid and recipe_id = rid;
    delete from public.notebook_entries where user_id = uid and recipe_id = rid;
    now_liked := false;
  else
    insert into public.likes (user_id, recipe_id) values (uid, rid);
    insert into public.notebook_entries (user_id, recipe_id) values (uid, rid)
      on conflict do nothing;
    now_liked := true;
  end if;

  return jsonb_build_object('liked', now_liked, 'like_count', public.recipe_like_count(rid));
end;
$$;

revoke all on function public.toggle_like(uuid) from public, anon;
grant execute on function public.toggle_like(uuid) to authenticated;

-- 3) Anketler
create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  question text not null check (char_length(question) between 3 and 200),
  created_at timestamptz not null default now()
);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.polls(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 100),
  position smallint not null check (position between 0 and 5),
  unique (poll_id, position)
);

create table if not exists public.poll_votes (
  poll_id uuid not null references public.polls(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  option_id uuid not null references public.poll_options(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

create index if not exists poll_options_poll_idx on public.poll_options(poll_id);
create index if not exists poll_votes_option_idx on public.poll_votes(option_id);
create index if not exists polls_author_idx on public.polls(author_id);
create index if not exists poll_votes_user_idx on public.poll_votes(user_id);

alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;

create policy "Anketler herkese görünür" on public.polls
  for select using (true);
create policy "Kullanıcı kendi adına anket açar" on public.polls
  for insert with check (author_id = (select auth.uid()));
create policy "Kullanıcı kendi anketini siler" on public.polls
  for delete using (author_id = (select auth.uid()));

create policy "Seçenekler herkese görünür" on public.poll_options
  for select using (true);
create policy "Anket sahibi seçenek ekler" on public.poll_options
  for insert with check (exists (
    select 1 from public.polls p
    where p.id = poll_options.poll_id and p.author_id = (select auth.uid())));

-- Kimin neye oy verdiği gizli: herkes yalnızca kendi oyunu görür
create policy "Kendi oyumu görürüm" on public.poll_votes
  for select using (user_id = (select auth.uid()));
create policy "Kullanıcı bir kez oy verir" on public.poll_votes
  for insert with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.poll_options o
                where o.id = poll_votes.option_id and o.poll_id = poll_votes.poll_id));

-- Sonuçlar yalnızca toplam olarak
create or replace function public.poll_option_counts(pids uuid[])
returns table (option_id uuid, votes bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select o.id, count(v.user_id)
  from public.poll_options o
  left join public.poll_votes v on v.option_id = o.id
  where o.poll_id = any(pids)
  group by o.id;
$$;

revoke all on function public.poll_option_counts(uuid[]) from public;
grant execute on function public.poll_option_counts(uuid[]) to anon, authenticated;

-- Anket + seçenekleri tek işlemde
create or replace function public.create_poll(q text, opts text[])
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  pid uuid;
  clean text[];
begin
  if uid is null then
    raise exception 'Giriş gerekli' using errcode = '28000';
  end if;
  select coalesce(array_agg(btrim(x)), '{}') into clean
    from unnest(opts) as x where btrim(x) <> '';
  if cardinality(clean) < 2 or cardinality(clean) > 6 then
    raise exception 'Anket 2 ile 6 arasında seçenek içermeli';
  end if;
  insert into public.polls (author_id, question) values (uid, btrim(q)) returning id into pid;
  insert into public.poll_options (poll_id, label, position)
    select pid, clean[i], i - 1 from generate_subscripts(clean, 1) as i;
  return pid;
end;
$$;

revoke all on function public.create_poll(text, text[]) from public, anon;
grant execute on function public.create_poll(text, text[]) to authenticated;
