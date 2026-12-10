import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NotebookSection from '../components/NotebookSection';
import Switch from '../components/Switch';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useLikes } from '../context/LikesContext';
import { useToast } from '../context/ToastContext';
import { fetchMyRecipes, fetchNotebookIds, friendlyError, setInNotebook, updateProfile } from '../lib/api';
import type { Recipe } from '../lib/types';

export default function MyNotebook() {
  const { userId, profile, refreshProfile, requireAuth, loading } = useAuth();
  const { version } = useLikes();
  const toast = useToast();
  const [mine, setMine] = useState<Recipe[]>([]);
  const [inBook, setInBook] = useState<Set<string>>(new Set());
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (!loading && !userId) requireAuth();
  }, [loading, userId, requireAuth]);

  useEffect(() => {
    if (!userId) return;
    fetchMyRecipes(userId).then(setMine).catch(() => undefined);
    fetchNotebookIds(userId).then(setInBook).catch(() => undefined);
  }, [userId, version, bump]);

  if (!userId || !profile)
    return (
      <div className="px-4 py-16">
        <EmptyState emoji="🔐" title="Defterini görmek için giriş yap" action={<button className="btn-primary" onClick={() => requireAuth()}>Giriş yap</button>} />
      </div>
    );

  const setPublic = async (v: boolean) => {
    try {
      await updateProfile(userId, { notebook_is_public: v });
      await refreshProfile();
      toast(v ? 'Defterin artık herkese açık' : 'Defterin gizli');
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  const toggle = async (r: Recipe) => {
    const has = inBook.has(r.id);
    try {
      await setInNotebook(userId, r.id, !has);
      setBump((b) => b + 1);
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  const name = profile.display_name || profile.username;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-5xl tracking-wide">DEFTERİM</h1>
          <p className="text-ink/60 dark:text-cream/60">Kendi tariflerin ve kalbini çalan tarifler, bir arada.</p>
        </div>
        <div className="md:w-96">
          <Switch
            checked={profile.notebook_is_public}
            onChange={setPublic}
            label={profile.notebook_is_public ? 'Defterim herkese açık' : 'Defterim gizli'}
            hint={profile.notebook_is_public ? 'Başkaları profilinden görüntüleyebilir.' : 'Sadece sen görebilirsin.'}
          />
        </div>
      </div>

      <NotebookSection key={bump} userId={userId} ownerName={name} isMine />

      <section className="mt-14">
        <h2 className="mb-1 text-2xl font-extrabold">Tariflerim</h2>
        <p className="mb-4 text-sm text-ink/60 dark:text-cream/60">Kendi tariflerini deftere ekleyip çıkarabilirsin.</p>
        {mine.length === 0 ? (
          <EmptyState emoji="👩‍🍳" title="Henüz tarif paylaşmadın" action={<Link to="/ekle" className="btn-primary">İlk tarifini ekle</Link>} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {mine.map((r) => (
              <li key={r.id} className="card flex items-center gap-3 p-3">
                <Link to={`/tarif/${r.id}`} className="min-w-0 flex-1">
                  <p className="truncate font-bold">{r.title}</p>
                  <p className="text-xs text-ink/50 dark:text-cream/50">{r.is_public ? '🌍 Herkese açık' : '🔒 Gizli'}</p>
                </Link>
                <button onClick={() => toggle(r)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${inBook.has(r.id) ? 'bg-olive/15 text-olive dark:text-saffron' : 'bg-ink/5 dark:bg-cream/10'}`}>
                  {inBook.has(r.id) ? '📕 Defterden çıkar' : '📒 Deftere ekle'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
