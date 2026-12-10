import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { supabase } from '../lib/supabase';
import { fetchProfile } from '../lib/api';
import type { Profile } from '../lib/types';

/** Android uygulamasında OAuth dönüşü için özel şema (AndroidManifest'te tanımlı) */
export const NATIVE_REDIRECT = 'com.tarifdefteri.app://auth-callback';

interface AuthCtx {
  session: Session | null;
  userId: string | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  /** Girişliyse işlemi çalıştırır, değilse giriş penceresini açar ve girişten sonra çalıştırır. */
  requireAuth: (action?: () => void) => boolean;
  authOpen: boolean;
  closeAuth: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const pending = useRef<(() => void) | null>(null);
  const userId = session?.user.id ?? null;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Android: Google girişinden uygulamaya geri dönüş
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const h = CapApp.addListener('appUrlOpen', async ({ url }) => {
      if (!url.startsWith(NATIVE_REDIRECT)) return;
      const code = new URL(url.replace(NATIVE_REDIRECT, 'https://x/cb')).searchParams.get('code');
      if (code) await supabase.auth.exchangeCodeForSession(code);
      await Browser.close().catch(() => undefined);
    });
    return () => {
      h.then((x) => x.remove());
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!userId) return setProfile(null);
    setProfile(await fetchProfile(userId));
  }, [userId]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  // Giriş yapılınca bekleyen işlemi çalıştır
  useEffect(() => {
    if (userId && pending.current) {
      const fn = pending.current;
      pending.current = null;
      setAuthOpen(false);
      setTimeout(fn, 50);
    } else if (userId) {
      setAuthOpen(false);
    }
  }, [userId]);

  const requireAuth = useCallback(
    (action?: () => void) => {
      if (userId) {
        action?.();
        return true;
      }
      pending.current = action ?? null;
      setAuthOpen(true);
      return false;
    },
    [userId],
  );

  const signInWithGoogle = useCallback(async () => {
    if (Capacitor.isNativePlatform()) {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (data.url) await Browser.open({ url: data.url, windowName: '_self' });
    } else {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + window.location.pathname },
      });
      if (error) throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const value = useMemo<AuthCtx>(
    () => ({
      session,
      userId,
      profile,
      loading,
      refreshProfile,
      requireAuth,
      authOpen,
      closeAuth: () => {
        pending.current = null;
        setAuthOpen(false);
      },
      signInWithGoogle,
      signOut,
    }),
    [session, userId, profile, loading, refreshProfile, requireAuth, authOpen, signInWithGoogle, signOut],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('AuthProvider eksik');
  return c;
}
