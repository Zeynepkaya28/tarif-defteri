import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import Hero from '../components/Hero';
import CategoryBar from '../components/CategoryBar';
import SearchSort from '../components/SearchSort';
import RecipeCard from '../components/RecipeCard';
import EmptyState from '../components/EmptyState';
import { fetchExplore, friendlyError } from '../lib/api';
import { CATEGORIES, type Category, type Recipe, type SortKey } from '../lib/types';

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function Home() {
  // Filtreler adres çubuğunda: geri dönünce ve paylaşınca korunur
  const [params, setParams] = useSearchParams();
  const catParam = params.get('kategori');
  const category = (CATEGORIES as readonly string[]).includes(catParam ?? '') ? (catParam as Category) : null;
  const sort = (['popular', 'newest', 'oldest'].includes(params.get('sirala') ?? '') ? params.get('sirala') : 'popular') as SortKey;
  const [search, setSearch] = useState(params.get('ara') ?? '');
  const debounced = useDebounced(search);

  const [items, setItems] = useState<Recipe[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const update = (k: string, v: string | null) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        if (v) n.set(k, v);
        else n.delete(k);
        return n;
      },
      { replace: true },
    );

  useEffect(() => {
    update('ara', debounced.trim() || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    fetchExplore({ category, search: debounced, sort, page: 0 })
      .then((r) => {
        if (!alive) return;
        setItems(r.items);
        setHasMore(r.hasMore);
        setPage(0);
      })
      .catch((e) => alive && setError(friendlyError(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [category, debounced, sort]);

  const loadMore = async () => {
    setLoading(true);
    try {
      const r = await fetchExplore({ category, search: debounced, sort, page: page + 1 });
      setItems((x) => [...x, ...r.items.filter((i) => !x.some((y) => y.id === i.id))]);
      setHasMore(r.hasMore);
      setPage((p) => p + 1);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Hero />
      <section className="mx-auto -mt-6 max-w-6xl px-4 pb-16" aria-label="Tarifler">
        <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-30 -mx-4 flex flex-col gap-3 bg-gradient-to-b from-cream via-cream/90 to-cream/0 px-4 pb-5 pt-3 dark:from-coal dark:via-coal/90 dark:to-coal/0">
          <CategoryBar value={category} onChange={(c) => update('kategori', c)} />
          <SearchSort search={search} onSearch={setSearch} sort={sort} onSort={(s) => update('sirala', s === 'popular' ? null : s)} />
        </div>

        {error && (
          <p role="alert" className="my-6 rounded-2xl bg-red-500/10 px-4 py-3 text-center font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {loading && items.length === 0 ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card h-80 animate-pulse bg-ink/5 dark:bg-cream/5" />
            ))}
          </div>
        ) : items.length === 0 && !error ? (
          <div className="mt-10">
            <EmptyState emoji={debounced ? '🔍' : '🍳'} title={debounced ? 'Bu aramayla eşleşen tarif yok' : 'Bu kategoride henüz tarif yok'}>
              {debounced ? 'Başka bir malzeme ya da tarif adı dene; belki “mercimek” ya da “patlıcan”?' : 'İlk tarifi sen paylaş, mutfağın yıldızı ol!'}
            </EmptyState>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {items.map((r, i) => (
                <RecipeCard key={r.id} recipe={r} index={i} />
              ))}
            </AnimatePresence>
          </div>
        )}

        {hasMore && (
          <div className="mt-8 flex justify-center">
            <button onClick={loadMore} disabled={loading} className="btn-secondary">
              {loading ? 'Yükleniyor…' : 'Daha fazla tarif'}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
