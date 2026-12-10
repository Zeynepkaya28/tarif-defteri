import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PhotoCarousel from '../components/PhotoCarousel';
import HeartButton from '../components/HeartButton';
import EmptyState from '../components/EmptyState';
import { shortCategory } from '../components/RecipeCard';
import { useAuth } from '../context/AuthContext';
import { useLikes } from '../context/LikesContext';
import { useToast } from '../context/ToastContext';
import { deleteRecipe, fetchNotebookIds, fetchRecipe, friendlyError, setInNotebook, setRecipePublic } from '../lib/api';
import { CATEGORY_EMOJI, recipePhotos, type Category, type Recipe } from '../lib/types';

/** Tarif detayı: karttan açılınca pencere (modal), doğrudan bağlantıyla açılınca sayfa. */
export default function RecipeDetail({ modal = false }: { modal?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userId } = useAuth();
  const { version } = useLikes();
  const toast = useToast();
  const [recipe, setRecipe] = useState<Recipe | null | undefined>(undefined);
  const [inBook, setInBook] = useState(false);
  const [checked, setChecked] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!id) return;
    setRecipe(undefined);
    fetchRecipe(id).then(setRecipe);
  }, [id, userId]);

  useEffect(() => {
    if (!userId || !id) return setInBook(false);
    fetchNotebookIds(userId).then((s) => setInBook(s.has(id)));
  }, [userId, id, version]);

  const close = () => (modal ? navigate(-1) : navigate('/'));

  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal]);

  const isOwner = !!recipe && recipe.author_id === userId;

  const toggleBook = async () => {
    if (!recipe || !userId) return;
    try {
      await setInNotebook(userId, recipe.id, !inBook);
      setInBook(!inBook);
      toast(inBook ? 'Defterinden çıkarıldı' : 'Defterine eklendi 📒');
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  const togglePublic = async () => {
    if (!recipe) return;
    const next = !recipe.is_public;
    if (!next && !confirm('Tarif gizlenince başkalarının defterlerinden ve beğenilerinden kaldırılır. Devam edilsin mi?')) return;
    try {
      await setRecipePublic(recipe.id, next);
      setRecipe({ ...recipe, is_public: next });
      toast(next ? 'Tarif artık herkese açık' : 'Tarif gizlendi');
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  const remove = async () => {
    if (!recipe || !confirm(`“${recipe.title}” kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`)) return;
    try {
      await deleteRecipe(recipe);
      toast('Tarif silindi');
      navigate('/', { replace: true });
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  const body =
    recipe === undefined ? (
      <div className="grid h-80 place-items-center text-ink/50 dark:text-cream/50">Tarif yükleniyor…</div>
    ) : recipe === null ? (
      <div className="p-8">
        <EmptyState emoji="🫙" title="Tarif bulunamadı">
          Bu tarif silinmiş ya da gizlenmiş olabilir.
        </EmptyState>
      </div>
    ) : (
      <article>
        <PhotoCarousel photos={recipePhotos(recipe)} alt={recipe.title} className="aspect-[16/10] w-full sm:aspect-[16/8]" />
        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className="rounded-full bg-saffron/20 px-3 py-1 text-ink dark:text-cream">
              {CATEGORY_EMOJI[recipe.category as Category] ?? '🍽️'} {shortCategory(recipe.category)}
            </span>
            {!recipe.is_public && <span className="rounded-full bg-ink/10 px-3 py-1 dark:bg-cream/10">🔒 Gizli</span>}
          </div>
          <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">{recipe.title}</h1>
          {recipe.username && (
            <p className="mt-1 text-sm text-ink/60 dark:text-cream/60">
              Paylaşan{' '}
              <Link to={`/u/${recipe.username}`} className="font-bold text-olive hover:underline dark:text-saffron">
                @{recipe.username}
              </Link>
            </p>
          )}
          {recipe.description && <p className="mt-4 text-lg leading-relaxed text-ink/80 dark:text-cream/80">{recipe.description}</p>}

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <Stat label="Süre" value={recipe.prep_minutes != null ? `${recipe.prep_minutes} dk` : '—'} icon="⏱" />
            <Stat label="Porsiyon" value={recipe.servings != null ? `${recipe.servings} kişilik` : '—'} icon="🍽️" />
            <div className="rounded-2xl bg-tomato/5 p-3 dark:bg-tomato/10">
              {recipe.is_public ? <HeartButton recipeId={recipe.id} count={recipe.like_count ?? 0} size="lg" /> : <span className="text-sm">Gizli tarif</span>}
              <div className="text-xs font-semibold text-ink/50 dark:text-cream/50">beğeni</div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {userId && (
              <button onClick={toggleBook} className="btn-secondary text-sm">
                {inBook ? '📕 Defterimden çıkar' : '📒 Defterime ekle'}
              </button>
            )}
            {isOwner && (
              <>
                <button onClick={togglePublic} className="btn-secondary text-sm">
                  {recipe.is_public ? '🔒 Gizli yap' : '🌍 Herkese aç'}
                </button>
                <button onClick={remove} className="btn-secondary text-sm text-red-600 dark:text-red-400">
                  🗑 Sil
                </button>
              </>
            )}
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_1.4fr]">
            <section>
              <h2 className="mb-3 text-xl font-extrabold">Malzemeler</h2>
              <ul className="space-y-2">
                {recipe.ingredients.map((ing, i) => {
                  const on = checked.has(i);
                  return (
                    <li key={i}>
                      <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-ink/5 dark:hover:bg-cream/5">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() =>
                            setChecked((s) => {
                              const n = new Set(s);
                              if (on) n.delete(i);
                              else n.add(i);
                              return n;
                            })
                          }
                          className="mt-1 h-4 w-4 accent-tomato"
                        />
                        <span className={on ? 'text-ink/40 line-through dark:text-cream/40' : ''}>{ing}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section>
              <h2 className="mb-3 text-xl font-extrabold">Yapılışı</h2>
              <ol className="space-y-4">
                {recipe.steps.map((s, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.04 }}
                    className="flex gap-4"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-tomato font-black text-white">{i + 1}</span>
                    <p className="pt-1 leading-relaxed">{s}</p>
                  </motion.li>
                ))}
              </ol>
            </section>
          </div>
          {recipe.photo_path?.includes('wikimedia.org') && (
            <p className="mt-8 text-xs text-ink/40 dark:text-cream/40">Fotoğraflar: Wikimedia Commons (CC lisanslı).</p>
          )}
        </div>
      </article>
    );

  if (!modal) return <div className="mx-auto max-w-4xl px-0 pb-16 sm:px-4 sm:pt-6"><div className="card overflow-hidden">{body}</div></div>;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={recipe?.title ?? 'Tarif'}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 80, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 240, damping: 28 }}
        className="relative max-h-[94dvh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-t-3xl bg-cream shadow-2xl dark:bg-[#1c1815] sm:rounded-3xl"
      >
        <button
          onClick={close}
          aria-label="Kapat"
          className="sticky left-full top-3 z-10 mr-3 mt-3 grid h-10 w-10 place-items-center rounded-full bg-white/85 text-2xl leading-none text-ink shadow backdrop-blur"
          style={{ marginBottom: '-3.25rem' }}
        >
          ×
        </button>
        {body}
      </motion.div>
    </motion.div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="rounded-2xl bg-ink/5 p-3 dark:bg-cream/5">
      <div className="text-xl" aria-hidden>
        {icon}
      </div>
      <div className="font-extrabold">{value}</div>
      <div className="text-xs font-semibold text-ink/50 dark:text-cream/50">{label}</div>
    </div>
  );
}
