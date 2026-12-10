-- API rollerine gereken en az yetki. RLS satır bazında ayrıca filtreler.
-- TRUNCATE RLS'i atladığı için istemci rollerinden kaldırılır.
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;

grant select on public.profiles, public.recipes, public.explore_recipes,
  public.notebook_entries, public.polls, public.poll_options to anon, authenticated;

grant update (username, display_name, avatar_url, notebook_is_public) on public.profiles to authenticated;
grant insert, update, delete on public.recipes to authenticated;
grant insert, delete on public.notebook_entries to authenticated;
grant select, insert, delete on public.likes to authenticated;
grant insert, delete on public.polls to authenticated;
grant insert on public.poll_options to authenticated;
grant select, insert on public.poll_votes to authenticated;

-- Arama: başlık + açıklama + malzemeler tek sütunda
create or replace view public.explore_recipes
with (security_invoker = true) as
select r.id, r.author_id, r.title, r.description, r.ingredients, r.steps,
       r.prep_minutes, r.servings, r.category, r.photo_path, r.is_public,
       r.created_at, r.updated_at, p.username, p.avatar_url,
       public.recipe_like_count(r.id) as like_count,
       r.photo_paths, p.display_name,
       lower(r.title || ' ' || coalesce(r.description, '') || ' ' || array_to_string(r.ingredients, ' ')) as search_text
from public.recipes r
join public.profiles p on p.id = r.author_id
where r.is_public;
