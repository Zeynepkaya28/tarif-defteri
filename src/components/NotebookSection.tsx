import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import NotebookBook from './NotebookBook';
import EmptyState from './EmptyState';
import { fetchNotebook, friendlyError } from '../lib/api';
import { useLikes } from '../context/LikesContext';
import type { Recipe } from '../lib/types';

/** Bir kullanıcının defterini yükleyip kitap olarak gösterir. */
export default function NotebookSection({ userId, ownerName, isMine }: { userId: string; ownerName: string; isMine: boolean }) {
  const { version } = useLikes();
  const [recipes, setRecipes] = useState<Recipe[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchNotebook(userId)
      .then((r) => alive && setRecipes(r))
      .catch((e) => alive && setError(friendlyError(e)));
    return () => {
      alive = false;
    };
  }, [userId, version]);

  if (error) return <p className="text-center text-red-600">{error}</p>;
  if (!recipes) return <div className="mx-auto h-[420px] max-w-xl animate-pulse rounded-3xl bg-ink/5 dark:bg-cream/5" />;
  if (!recipes.length)
    return (
      <EmptyState
        emoji="📖"
        title={isMine ? 'Defterin henüz bomboş' : 'Bu defterde henüz tarif yok'}
        action={
          isMine ? (
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/" className="btn-primary">
                Tarifleri keşfet
              </Link>
              <Link to="/ekle" className="btn-secondary">
                Kendi tarifini ekle
              </Link>
            </div>
          ) : undefined
        }
      >
        {isMine ? 'Beğendiğin her tarif ❤️ otomatik olarak buraya eklenir. Kendi tariflerin de burada durur.' : 'Sayfalar ilk tarifi bekliyor.'}
      </EmptyState>
    );
  return <NotebookBook ownerName={ownerName} recipes={recipes} />;
}
