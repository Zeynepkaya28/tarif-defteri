import imageCompression from 'browser-image-compression';
import { supabase, PHOTO_BUCKET } from './supabase';
import type { Poll, Profile, Recipe, SortKey } from './types';

const PAGE = 24;

/** Veritabanındaki public.tr_fold ile aynı sadeleştirme; regex'e yalnızca a-z, 0-9 ve boşluk kalır. */
export function foldTr(s: string): string {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  return s
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => map[c])
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export async function fetchExplore(opts: {
  category: string | null;
  search: string;
  sort: SortKey;
  page: number;
  authorId?: string;
}): Promise<{ items: Recipe[]; hasMore: boolean }> {
  let q = supabase
    .from('explore_recipes')
    .select('id,author_id,title,description,ingredients,steps,prep_minutes,servings,category,photo_path,photo_paths,is_public,created_at,username,display_name,avatar_url,like_count');

  if (opts.category) q = q.eq('category', opts.category);
  if (opts.authorId) q = q.eq('author_id', opts.authorId);

  // Kelime başı arama: her kelime, bir kelimenin BAŞINDA eşleşmeli ("p" → "Patlıcan", ama "kapya" değil).
  // Kısa aramalar (1–2 harf) yalnızca tarif adında; daha uzunları açıklama ve malzemelerde de aranır.
  const words = foldTr(opts.search).split(' ').filter(Boolean).slice(0, 5);
  if (words.length) {
    const short = words.join('').length <= 2;
    const column = short ? 'title_fold' : 'search_fold';
    for (const w of words) q = q.filter(column, 'imatch', `(^|[^a-z0-9])${w}`);
  }

  if (opts.sort === 'popular') q = q.order('like_count', { ascending: false }).order('created_at', { ascending: false });
  else q = q.order('created_at', { ascending: opts.sort === 'oldest' });

  const from = opts.page * PAGE;
  const { data, error } = await q.range(from, from + PAGE);
  if (error) throw error;
  const rows = (data ?? []) as Recipe[];
  return { items: rows.slice(0, PAGE), hasMore: rows.length > PAGE };
}

/** Açık tarif görünümden, gizli (kendi) tarif recipes tablosundan */
export async function fetchRecipe(id: string): Promise<Recipe | null> {
  const { data } = await supabase.from('explore_recipes').select('*').eq('id', id).maybeSingle();
  if (data) return data as Recipe;
  const { data: own } = await supabase
    .from('recipes')
    .select('*, profiles!recipes_author_id_fkey(username, display_name, avatar_url)')
    .eq('id', id)
    .maybeSingle();
  if (!own) return null;
  const { profiles, ...rest } = own as Recipe & { profiles: Pick<Profile, 'username' | 'display_name' | 'avatar_url'> };
  return { ...rest, ...profiles, like_count: undefined };
}

export async function fetchMyLikedIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('likes').select('recipe_id').eq('user_id', userId);
  if (error) throw error;
  return new Set((data ?? []).map((r) => r.recipe_id as string));
}

export async function toggleLike(recipeId: string): Promise<{ liked: boolean; like_count: number }> {
  const { data, error } = await supabase.rpc('toggle_like', { rid: recipeId });
  if (error) throw error;
  return data as { liked: boolean; like_count: number };
}

export async function fetchProfileByUsername(username: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('username', username).maybeSingle();
  return (data as Profile) ?? null;
}

export async function fetchProfile(id: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  return (data as Profile) ?? null;
}

export async function updateProfile(id: string, patch: Partial<Pick<Profile, 'notebook_is_public' | 'display_name' | 'avatar_url' | 'username'>>) {
  const { error } = await supabase.from('profiles').update(patch).eq('id', id);
  if (error) throw error;
}

/** Defter: notebook_entries + tarif + yazar adı. RLS açık/gizli defter kuralını uygular. */
export async function fetchNotebook(userId: string): Promise<Recipe[]> {
  const { data, error } = await supabase
    .from('notebook_entries')
    .select('added_at, recipes(*, profiles!recipes_author_id_fkey(username, display_name))')
    .eq('user_id', userId)
    .order('added_at', { ascending: true });
  if (error) throw error;
  return (data ?? [])
    .map((row) => {
      const r = (row as unknown as { recipes: (Recipe & { profiles: Profile | null }) | null }).recipes;
      if (!r) return null;
      const { profiles, ...rest } = r;
      return { ...rest, username: profiles?.username, display_name: profiles?.display_name } as Recipe;
    })
    .filter((r): r is Recipe => r !== null);
}

export async function fetchNotebookIds(userId: string): Promise<Set<string>> {
  const { data } = await supabase.from('notebook_entries').select('recipe_id').eq('user_id', userId);
  return new Set((data ?? []).map((r) => r.recipe_id as string));
}

export async function setInNotebook(userId: string, recipeId: string, inBook: boolean) {
  const { error } = inBook
    ? await supabase.from('notebook_entries').upsert({ user_id: userId, recipe_id: recipeId }, { ignoreDuplicates: true })
    : await supabase.from('notebook_entries').delete().eq('user_id', userId).eq('recipe_id', recipeId);
  if (error) throw error;
}

export async function fetchMyRecipes(userId: string): Promise<Recipe[]> {
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .eq('author_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Recipe[];
}

export async function setRecipePublic(id: string, isPublic: boolean) {
  const { error } = await supabase.from('recipes').update({ is_public: isPublic }).eq('id', id);
  if (error) throw error;
}

export async function deleteRecipe(recipe: Recipe) {
  const { error } = await supabase.from('recipes').delete().eq('id', recipe.id);
  if (error) throw error;
  const own = (recipe.photo_paths ?? []).filter((p) => !/^https?:/.test(p));
  if (own.length) await supabase.storage.from(PHOTO_BUCKET).remove(own);
}

// ---------- Fotoğraf ----------
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function compressPhoto(file: File): Promise<File> {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error('Yalnızca JPG, PNG veya WEBP yükleyebilirsin.');
  const out = await imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.82,
  });
  if (out.size > MAX_PHOTO_BYTES) throw new Error('Fotoğraf sıkıştırıldıktan sonra da 5 MB’tan büyük.');
  return out;
}

export async function uploadPhoto(userId: string, file: File): Promise<string> {
  const ext = file.type === 'image/webp' ? 'webp' : file.type === 'image/png' ? 'png' : 'jpg';
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function createRecipe(input: {
  author_id: string;
  title: string;
  category: string;
  description: string;
  ingredients: string[];
  steps: string[];
  prep_minutes: number | null;
  servings: number | null;
  photo_paths: string[];
  is_public: boolean;
}): Promise<string> {
  const { data, error } = await supabase
    .from('recipes')
    .insert({ ...input, photo_path: input.photo_paths[0] ?? null })
    .select('id')
    .single();
  if (error) throw error;
  // Kendi tarifi defterine de girsin
  await supabase.from('notebook_entries').insert({ user_id: input.author_id, recipe_id: data.id });
  return data.id as string;
}

// ---------- Anketler ----------
export async function fetchPolls(): Promise<Poll[]> {
  const { data, error } = await supabase
    .from('polls')
    .select('id, question, created_at, author_id, profiles!polls_author_id_fkey(username), poll_options(id, label, position)')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return ((data ?? []) as unknown as Poll[]).map((p) => ({
    ...p,
    poll_options: [...p.poll_options].sort((a, b) => a.position - b.position),
  }));
}

export async function fetchPollCounts(pollIds: string[]): Promise<Map<string, number>> {
  if (!pollIds.length) return new Map();
  const { data, error } = await supabase.rpc('poll_option_counts', { pids: pollIds });
  if (error) throw error;
  return new Map(((data ?? []) as { option_id: string; votes: number }[]).map((r) => [r.option_id, Number(r.votes)]));
}

export async function fetchMyVotes(userId: string): Promise<Map<string, string>> {
  const { data } = await supabase.from('poll_votes').select('poll_id, option_id').eq('user_id', userId);
  return new Map((data ?? []).map((r) => [r.poll_id as string, r.option_id as string]));
}

/** Oturumdaki kullanıcı adına oy verir (giriş penceresinden hemen sonra da çalışsın diye kimliği oturumdan alır). */
export async function vote(pollId: string, optionId: string): Promise<string> {
  const { data: s } = await supabase.auth.getSession();
  const userId = s.session?.user.id;
  if (!userId) throw new Error('Oy vermek için giriş yap.');
  const { error } = await supabase.from('poll_votes').insert({ user_id: userId, poll_id: pollId, option_id: optionId });
  if (error?.code === '23505') throw new Error('Bu ankete zaten oy verdin.');
  if (error) throw error;
  return userId;
}

export async function createPoll(question: string, options: string[]): Promise<string> {
  const { data, error } = await supabase.rpc('create_poll', { q: question, opts: options });
  if (error) throw error;
  return data as string;
}

export async function deletePoll(id: string) {
  const { error } = await supabase.from('polls').delete().eq('id', id);
  if (error) throw error;
}

export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : typeof e === 'object' && e && 'message' in e ? String((e as { message: unknown }).message) : String(e);
  if (/Invalid login credentials/i.test(msg)) return 'E-posta ya da şifre hatalı.';
  if (/Email not confirmed/i.test(msg)) return 'Önce e-postana gelen bağlantıyla hesabını doğrula.';
  if (/User already registered/i.test(msg)) return 'Bu e-postayla zaten bir hesap var.';
  if (/Password should be at least/i.test(msg)) return 'Şifre en az 6 karakter olmalı.';
  if (/duplicate key.*username/i.test(msg)) return 'Bu kullanıcı adı alınmış.';
  if (/Failed to fetch|NetworkError/i.test(msg)) return 'Bağlantı kurulamadı. İnternetini kontrol et.';
  return msg;
}
