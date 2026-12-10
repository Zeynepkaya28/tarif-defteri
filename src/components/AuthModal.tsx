import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { friendlyError } from '../lib/api';
import { ChefSilhouette } from './ChefAvatar';

const USERNAME_RE = /^[a-z0-9_.]{3,30}$/;

export default function AuthModal() {
  const { authOpen, closeAuth, signInWithGoogle } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (mode === 'signup' && !USERNAME_RE.test(username)) {
      setMsg({ kind: 'error', text: 'Kullanıcı adı 3–30 karakter olmalı; küçük harf, rakam, _ ve . kullanabilirsin.' });
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data: taken } = await supabase.from('profiles').select('id').eq('username', username).maybeSingle();
        if (taken) throw new Error('Bu kullanıcı adı alınmış.');
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username }, emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) setMsg({ kind: 'info', text: 'Neredeyse tamam! E-postana gelen doğrulama bağlantısına tıkla, sonra giriş yap.' });
      }
    } catch (err) {
      setMsg({ kind: 'error', text: friendlyError(err) });
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setMsg(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setMsg({ kind: 'error', text: friendlyError(err) });
    }
  };

  return (
    <AnimatePresence>
      {authOpen && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuth}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="w-full max-w-md rounded-t-3xl bg-cream p-6 shadow-2xl dark:bg-[#211c18] sm:rounded-3xl"
            style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
          >
            <div className="mb-5 flex items-center gap-3">
              <ChefSilhouette className="h-12 w-12 rounded-2xl" />
              <div>
                <h2 id="auth-title" className="text-xl font-extrabold">
                  {mode === 'login' ? 'Tekrar hoş geldin!' : 'Mutfağa katıl'}
                </h2>
                <p className="text-sm text-ink/60 dark:text-cream/60">Beğenmek, tarif eklemek ve oy vermek için giriş yap.</p>
              </div>
              <button type="button" onClick={closeAuth} aria-label="Kapat" className="ml-auto rounded-full p-2 text-xl leading-none hover:bg-ink/5 dark:hover:bg-cream/10">
                ×
              </button>
            </div>

            <button type="button" onClick={google} className="flex w-full items-center justify-center gap-3 rounded-full border border-ink/10 bg-white py-3 font-bold text-ink shadow-sm transition hover:shadow dark:border-white/10">
              <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
                <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
              </svg>
              Google ile devam et
            </button>

            <div className="my-4 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-ink/40 dark:text-cream/40">
              <span className="h-px flex-1 bg-current opacity-30" /> ya da <span className="h-px flex-1 bg-current opacity-30" />
            </div>

            <form onSubmit={submit} className="flex flex-col gap-3">
              {mode === 'signup' && (
                <input
                  className="field rounded-2xl px-4 py-3"
                  placeholder="Kullanıcı adı (ör. ayse_mutfakta)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().trim())}
                  autoComplete="username"
                  required
                />
              )}
              <input className="field rounded-2xl px-4 py-3" type="email" placeholder="E-posta" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
              <input
                className="field rounded-2xl px-4 py-3"
                type="password"
                placeholder="Şifre (en az 6 karakter)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={6}
                required
              />
              {msg && (
                <p role="status" className={`rounded-2xl px-4 py-2 text-sm font-semibold ${msg.kind === 'error' ? 'bg-red-500/10 text-red-600 dark:text-red-400' : 'bg-olive/15 text-olive dark:text-saffron'}`}>
                  {msg.text}
                </p>
              )}
              <button disabled={busy} className="btn-primary mt-1">
                {busy ? 'Bekle…' : mode === 'login' ? 'Giriş yap' : 'Hesap oluştur'}
              </button>
            </form>

            <p className="mt-4 text-center text-sm">
              {mode === 'login' ? 'Hesabın yok mu?' : 'Zaten üye misin?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'signup' : 'login');
                  setMsg(null);
                }}
                className="font-bold text-tomato hover:underline"
              >
                {mode === 'login' ? 'Kayıt ol' : 'Giriş yap'}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
