import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createPoll, deletePoll, fetchMyVotes, fetchPollCounts, fetchPolls, friendlyError, vote } from '../lib/api';
import type { Poll } from '../lib/types';

export default function Polls() {
  const { userId, requireAuth } = useAuth();
  const toast = useToast();
  const [polls, setPolls] = useState<Poll[] | null>(null);
  const [counts, setCounts] = useState<Map<string, number>>(new Map());
  const [mine, setMine] = useState<Map<string, string>>(new Map());
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      const p = await fetchPolls();
      setPolls(p);
      setCounts(await fetchPollCounts(p.map((x) => x.id)));
    } catch (e) {
      toast(friendlyError(e), 'error');
      setPolls([]);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (userId) fetchMyVotes(userId).then(setMine);
    else setMine(new Map());
  }, [userId]);

  const onVote = (poll: Poll, optionId: string) =>
    requireAuth(async () => {
      if (mine.has(poll.id)) return toast('Bu ankete zaten oy verdin.');
      setMine((m) => new Map(m).set(poll.id, optionId));
      setCounts((c) => new Map(c).set(optionId, (c.get(optionId) ?? 0) + 1));
      try {
        await vote(poll.id, optionId);
        const fresh = await fetchPollCounts([poll.id]);
        setCounts((c) => new Map([...c, ...fresh]));
      } catch (e) {
        toast(friendlyError(e), 'error');
        load();
      }
    });

  const onDelete = async (poll: Poll) => {
    if (!confirm('Anket ve tüm oyları silinsin mi?')) return;
    try {
      await deletePoll(poll.id);
      setPolls((p) => p?.filter((x) => x.id !== poll.id) ?? null);
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-wide">ANKETLER</h1>
          <p className="text-ink/60 dark:text-cream/60">Mutfak tartışmaları burada çözülür. Oylar gizli, sonuçlar herkese açık.</p>
        </div>
        <button onClick={() => requireAuth(() => setCreating(true))} className="btn-primary shrink-0">
          + Anket
        </button>
      </div>

      <AnimatePresence>
        {creating && (
          <CreatePoll
            onCancel={() => setCreating(false)}
            onCreated={() => {
              setCreating(false);
              load();
              toast('Anketin yayında 🗳️');
            }}
          />
        )}
      </AnimatePresence>

      {polls === null ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="card h-56 animate-pulse bg-ink/5 dark:bg-cream/5" />
          ))}
        </div>
      ) : polls.length === 0 ? (
        <EmptyState emoji="🗳️" title="Henüz anket yok" action={<button className="btn-primary" onClick={() => requireAuth(() => setCreating(true))}>İlk anketi sen aç</button>}>
          “Menemene soğan konur mu?” gibi asırlık soruları sormanın tam zamanı.
        </EmptyState>
      ) : (
        <div className="space-y-5">
          {polls.map((p) => {
            const total = p.poll_options.reduce((s, o) => s + (counts.get(o.id) ?? 0), 0);
            const myVote = mine.get(p.id);
            return (
              <motion.article key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-5 sm:p-6">
                <div className="mb-1 flex items-start justify-between gap-3">
                  <h2 className="text-xl font-extrabold">{p.question}</h2>
                  {p.author_id === userId && (
                    <button onClick={() => onDelete(p)} className="text-sm text-ink/40 hover:text-red-600 dark:text-cream/40" aria-label="Anketi sil">
                      🗑
                    </button>
                  )}
                </div>
                <p className="mb-4 text-xs text-ink/50 dark:text-cream/50">
                  {p.profiles?.username && (
                    <>
                      <Link to={`/u/${p.profiles.username}`} className="font-bold hover:underline">
                        @{p.profiles.username}
                      </Link>{' '}
                      ·{' '}
                    </>
                  )}
                  {total} oy
                </p>
                <ul className="space-y-2">
                  {p.poll_options.map((o) => {
                    const c = counts.get(o.id) ?? 0;
                    const pct = total ? Math.round((c / total) * 100) : 0;
                    const chosen = myVote === o.id;
                    return (
                      <li key={o.id}>
                        <button
                          type="button"
                          disabled={!!myVote}
                          onClick={() => onVote(p, o.id)}
                          className={`relative w-full overflow-hidden rounded-2xl border px-4 py-3 text-left font-semibold transition ${
                            chosen ? 'border-tomato' : 'border-ink/10 dark:border-cream/10'
                          } ${myVote ? 'cursor-default' : 'hover:border-tomato/60'}`}
                          aria-label={`${o.label}: yüzde ${pct}, ${c} oy${chosen ? ', senin oyun' : ''}`}
                        >
                          <motion.span
                            className={`absolute inset-y-0 left-0 ${chosen ? 'bg-tomato/25' : 'bg-saffron/25'}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ type: 'spring', stiffness: 90, damping: 20 }}
                            aria-hidden
                          />
                          <span className="relative flex items-center justify-between gap-3">
                            <span>
                              {chosen && '✓ '}
                              {o.label}
                            </span>
                            <span className="tabular-nums text-sm">
                              %{pct} <span className="text-ink/40 dark:text-cream/40">({c})</span>
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {!myVote && <p className="mt-3 text-xs text-ink/50 dark:text-cream/50">{userId ? 'Oy vermek için bir seçeneğe dokun. Her ankete bir kez oy verebilirsin.' : 'Oy vermek için giriş yap.'}</p>}
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CreatePoll({ onCancel, onCreated }: { onCancel: () => void; onCreated: () => void }) {
  const [q, setQ] = useState('');
  const [opts, setOpts] = useState(['', '']);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = opts.map((o) => o.trim()).filter(Boolean);
    if (q.trim().length < 3) return setErr('Soru en az 3 karakter olmalı.');
    if (clean.length < 2) return setErr('En az 2 seçenek gir.');
    if (new Set(clean.map((c) => c.toLocaleLowerCase('tr'))).size !== clean.length) return setErr('Seçenekler birbirinden farklı olmalı.');
    setBusy(true);
    try {
      await createPoll(q.trim(), clean);
      onCreated();
    } catch (e2) {
      setErr(friendlyError(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.form
      onSubmit={submit}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="mb-6 overflow-hidden"
    >
      <div className="card space-y-3 p-5">
        <input className="field w-full rounded-2xl px-4 py-3 font-bold" placeholder="Sorun ne? (ör. Mantıya sarımsak olmazsa olmaz mı?)" value={q} onChange={(e) => setQ(e.target.value)} maxLength={200} autoFocus />
        {opts.map((o, i) => (
          <div key={i} className="flex gap-2">
            <input
              className="field flex-1 rounded-2xl px-4 py-2.5"
              placeholder={`${i + 1}. seçenek`}
              value={o}
              maxLength={100}
              onChange={(e) => setOpts((x) => x.map((y, j) => (j === i ? e.target.value : y)))}
            />
            {opts.length > 2 && (
              <button type="button" onClick={() => setOpts((x) => x.filter((_, j) => j !== i))} className="rounded-full px-3 text-lg text-ink/40 hover:text-red-600" aria-label="Seçeneği sil">
                ×
              </button>
            )}
          </div>
        ))}
        {opts.length < 6 && (
          <button type="button" onClick={() => setOpts((x) => [...x, ''])} className="text-sm font-bold text-tomato">
            + Seçenek ekle ({opts.length}/6)
          </button>
        )}
        {err && <p className="text-sm font-semibold text-red-600">{err}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="btn-secondary">
            Vazgeç
          </button>
          <button disabled={busy} className="btn-primary">
            {busy ? 'Yayınlanıyor…' : 'Yayınla'}
          </button>
        </div>
      </div>
    </motion.form>
  );
}
