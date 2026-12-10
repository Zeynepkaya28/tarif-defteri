import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ThemeToggle from './ThemeToggle';
import Avatar from './ChefAvatar';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/', label: 'Keşfet', icon: 'M3 11.5 12 4l9 7.5M5 10v10h14V10', auth: false },
  { to: '/defter', label: 'Defterim', icon: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', auth: true },
  { to: '/ekle', label: 'Ekle', icon: 'M12 5v14M5 12h14', auth: true, primary: true },
  { to: '/anketler', label: 'Anketler', icon: 'M5 20V10M12 20V4M19 20v-7', auth: false },
];

function Icon({ d, className = 'h-5 w-5' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const { userId, profile, requireAuth } = useAuth();
  const navigate = useNavigate();

  const guarded = (to: string, needsAuth: boolean) => (e: React.MouseEvent) => {
    if (needsAuth && !userId) {
      e.preventDefault();
      requireAuth(() => navigate(to));
    }
  };

  return (
    <div className="min-h-dvh pb-24 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/70 backdrop-blur-xl dark:border-cream/5 dark:bg-coal/70" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link to="/" className="flex items-center gap-2" aria-label="Tarif Defteri ana sayfa">
            <img src="/favicon.svg" alt="" className="h-9 w-9" />
            <span className="font-display text-2xl tracking-wide">TARİF DEFTERİ</span>
          </Link>
          <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Ana menü">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                onClick={guarded(n.to, n.auth)}
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition ${
                    n.primary ? 'bg-tomato text-white hover:bg-tomato-dark' : isActive ? 'text-tomato' : 'text-ink/70 hover:text-ink dark:text-cream/70 dark:hover:text-cream'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon d={n.icon} className="h-4 w-4" />
                    {n.primary ? 'Tarif ekle' : n.label}
                    {isActive && !n.primary && <motion.span layoutId="nav-dot" className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-tomato" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {userId && profile ? (
              <Link to={`/u/${profile.username}`} aria-label="Profilim" className="transition hover:scale-105">
                <Avatar url={profile.avatar_url} name={profile.username} />
              </Link>
            ) : (
              <button type="button" onClick={() => requireAuth()} className="rounded-full px-4 py-2 text-sm font-bold text-tomato hover:bg-tomato/10">
                Giriş yap
              </button>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* Mobil alt menü */}
      <nav
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-3xl border border-white/40 bg-white/70 px-2 py-1.5 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-black/50 md:hidden"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        aria-label="Alt menü"
      >
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            onClick={guarded(n.to, n.auth)}
            className={({ isActive }) =>
              n.primary
                ? 'grid h-12 w-12 -translate-y-3 place-items-center rounded-full bg-tomato text-white shadow-lg shadow-tomato/40'
                : `flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1 text-[11px] font-bold ${isActive ? 'text-tomato' : 'text-ink/60 dark:text-cream/60'}`
            }
            aria-label={n.label}
          >
            <Icon d={n.icon} className={n.primary ? 'h-6 w-6' : 'h-5 w-5'} />
            {!n.primary && n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
