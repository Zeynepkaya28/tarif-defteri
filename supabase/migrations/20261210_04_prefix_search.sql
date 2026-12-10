-- Kelime başı arama için Türkçe harfleri sadeleştir (ç→c, ğ→g, ı/İ→i, ö→o, ş→s, ü→u).
-- lower('İ') bu veritabanında 'i' + U+0307 (birleşen nokta) verdiği için o işaret de silinir.
create or replace function public.tr_fold(t text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select translate(lower(coalesce(t, '')), 'çğıöşüâîû' || chr(775), 'cgiosuaiu');
$$;

create or replace view public.explore_recipes
with (security_invoker = true) as
select r.id, r.author_id, r.title, r.description, r.ingredients, r.steps,
       r.prep_minutes, r.servings, r.category, r.photo_path, r.is_public,
       r.created_at, r.updated_at, p.username, p.avatar_url,
       public.recipe_like_count(r.id) as like_count,
       r.photo_paths, p.display_name,
       lower(r.title || ' ' || coalesce(r.description, '') || ' ' || array_to_string(r.ingredients, ' ')) as search_text,
       public.tr_fold(r.title) as title_fold,
       public.tr_fold(r.title || ' ' || coalesce(r.description, '') || ' ' || array_to_string(r.ingredients, ' ')) as search_fold
from public.recipes r
join public.profiles p on p.id = r.author_id
where r.is_public;
