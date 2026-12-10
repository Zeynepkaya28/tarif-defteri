import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { fetchMyLikedIds, friendlyError, toggleLike } from '../lib/api';
import { useToast } from './ToastContext';

interface LikesCtx {
  isLiked: (id: string) => boolean;
  /** Sunucudan gelen en güncel sayı (yoksa undefined) */
  countFor: (id: string, fallback: number) => number;
  toggle: (id: string, currentCount: number) => void;
  /** Beğeni/defter değişince artar; defter ekranları yeniden yüklenir */
  version: number;
}

const Ctx = createContext<LikesCtx | null>(null);

export function LikesProvider({ children }: { children: ReactNode }) {
  const { userId, requireAuth } = useAuth();
  const toast = useToast();
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [counts, setCounts] = useState<Map<string, number>>(new Map());
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!userId) {
      setLiked(new Set());
      return;
    }
    fetchMyLikedIds(userId).then(setLiked).catch(() => undefined);
  }, [userId]);

  const doToggle = useCallback(
    async (id: string, currentCount: number) => {
      if (busy.has(id)) return;
      const was = liked.has(id);
      // İyimser güncelleme
      setBusy((b) => new Set(b).add(id));
      setLiked((s) => {
        const n = new Set(s);
        if (was) n.delete(id);
        else n.add(id);
        return n;
      });
      setCounts((m) => new Map(m).set(id, Math.max(0, (m.get(id) ?? currentCount) + (was ? -1 : 1))));
      try {
        const res = await toggleLike(id);
        setLiked((s) => {
          const n = new Set(s);
          if (res.liked) n.add(id);
          else n.delete(id);
          return n;
        });
        setCounts((m) => new Map(m).set(id, Number(res.like_count)));
        setVersion((v) => v + 1);
        toast(res.liked ? 'Beğenildi ve defterine eklendi 📒' : 'Beğeni ve defter kaydı kaldırıldı');
      } catch (e) {
        setLiked((s) => {
          const n = new Set(s);
          if (was) n.add(id);
          else n.delete(id);
          return n;
        });
        setCounts((m) => new Map(m).set(id, currentCount));
        toast(friendlyError(e), 'error');
      } finally {
        setBusy((b) => {
          const n = new Set(b);
          n.delete(id);
          return n;
        });
      }
    },
    [busy, liked, toast],
  );

  const value = useMemo<LikesCtx>(
    () => ({
      isLiked: (id) => liked.has(id),
      countFor: (id, fallback) => counts.get(id) ?? fallback,
      toggle: (id, c) => {
        requireAuth(() => doToggle(id, c));
      },
      version,
    }),
    [liked, counts, requireAuth, doToggle, version],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLikes() {
  const c = useContext(Ctx);
  if (!c) throw new Error('LikesProvider eksik');
  return c;
}
