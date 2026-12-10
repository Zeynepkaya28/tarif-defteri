import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLikes } from '../context/LikesContext';

/**
 * Kalp: beğenir + deftere ekler; tekrar basınca ikisini de geri alır.
 * Sayı herkese görünür; kalbin dolu olması yalnızca beğenen kişiye görünür.
 */
export default function HeartButton({ recipeId, count, size = 'md' }: { recipeId: string; count: number; size?: 'md' | 'lg' }) {
  const { isLiked, countFor, toggle } = useLikes();
  const liked = isLiked(recipeId);
  const shown = countFor(recipeId, count);
  const [burst, setBurst] = useState(0);
  const big = size === 'lg';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        if (!liked) setBurst((b) => b + 1);
        toggle(recipeId, shown);
      }}
      aria-pressed={liked}
      aria-label={liked ? 'Beğeniyi ve defter kaydını kaldır' : 'Beğen ve defterime ekle'}
      className={`group relative inline-flex items-center gap-2 rounded-full font-bold transition-colors ${
        big ? 'px-4 py-2 text-base' : 'px-3 py-1.5 text-sm'
      } ${liked ? 'bg-tomato/10 text-tomato' : 'text-ink/70 hover:bg-tomato/10 hover:text-tomato dark:text-cream/70'}`}
    >
      <span className="relative inline-flex">
        <motion.svg
          key={liked ? 'on' : 'off'}
          viewBox="0 0 24 24"
          className={big ? 'h-7 w-7' : 'h-6 w-6'}
          initial={{ scale: liked ? 0.4 : 1 }}
          animate={{ scale: liked ? [0.4, 1.35, 0.9, 1.1, 1] : 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          aria-hidden
        >
          <path
            d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 4.4 2.5h1.6c.8-1.3 2.3-2.5 4.4-2.5 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"
            fill={liked ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </motion.svg>
        <AnimatePresence>
          {burst > 0 && liked && (
            <motion.span key={burst} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
                    style={{ background: i % 2 ? '#f2a541' : '#e4572e' }}
                    initial={{ x: '-50%', y: '-50%', scale: 1 }}
                    animate={{ x: `calc(-50% + ${Math.cos(a) * 20}px)`, y: `calc(-50% + ${Math.sin(a) * 20}px)`, scale: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                );
              })}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <motion.span key={shown} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="tabular-nums">
        {shown}
      </motion.span>
      <span className="sr-only">beğeni</span>
    </button>
  );
}
