import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

/** Karanlıkta parlayan ay, aydınlıkta parlayan güneş; geçişte dönerek değişir. */
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Aydınlık moda geç' : 'Karanlık moda geç'}
      title={dark ? 'Aydınlık mod' : 'Karanlık mod'}
      className="relative grid h-11 w-11 place-items-center rounded-full bg-white/60 shadow-soft backdrop-blur-md transition hover:scale-105 dark:bg-white/10"
    >
      <AnimatePresence mode="wait" initial={false}>
        {dark ? (
          <motion.svg
            key="moon"
            viewBox="0 0 24 24"
            className="glow-moon h-6 w-6 text-[#f6e7b0]"
            initial={{ rotate: -120, scale: 0.4, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 120, scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            aria-hidden
          >
            <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z" fill="currentColor" />
            <circle cx="15.5" cy="6" r="0.9" fill="currentColor" opacity=".7" />
            <circle cx="19" cy="9.5" r="0.6" fill="currentColor" opacity=".6" />
          </motion.svg>
        ) : (
          <motion.svg
            key="sun"
            viewBox="0 0 24 24"
            className="glow-sun h-6 w-6 text-saffron"
            initial={{ rotate: 120, scale: 0.4, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -120, scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            aria-hidden
          >
            <circle cx="12" cy="12" r="4.6" fill="currentColor" />
            <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="sun-rays">
              <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
            </g>
          </motion.svg>
        )}
      </AnimatePresence>
    </button>
  );
}
