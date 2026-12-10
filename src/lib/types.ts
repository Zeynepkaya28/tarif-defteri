export const CATEGORIES = [
  'Tatlı Tarifleri',
  'Yemek Tarifleri',
  'Meze Tarifleri',
  'İçecek Tarifleri',
  'Çorba Tarifleri',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_EMOJI: Record<Category, string> = {
  'Tatlı Tarifleri': '🍮',
  'Yemek Tarifleri': '🍲',
  'Meze Tarifleri': '🫒',
  'İçecek Tarifleri': '🥤',
  'Çorba Tarifleri': '🥣',
};

export type SortKey = 'popular' | 'newest' | 'oldest';

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  notebook_is_public: boolean;
}

export interface Recipe {
  id: string;
  author_id: string;
  title: string;
  description: string | null;
  ingredients: string[];
  steps: string[];
  prep_minutes: number | null;
  servings: number | null;
  category: string | null;
  photo_path: string | null;
  photo_paths: string[] | null;
  is_public: boolean;
  created_at: string;
  /** explore_recipes görünümünden gelir */
  username?: string;
  display_name?: string | null;
  avatar_url?: string | null;
  like_count?: number;
}

export interface PollOption {
  id: string;
  label: string;
  position: number;
}

export interface Poll {
  id: string;
  question: string;
  created_at: string;
  author_id: string;
  profiles?: { username: string } | null;
  poll_options: PollOption[];
}

export function recipePhotos(r: Pick<Recipe, 'photo_path' | 'photo_paths'>): string[] {
  const list = r.photo_paths?.length ? r.photo_paths : r.photo_path ? [r.photo_path] : [];
  return list;
}
