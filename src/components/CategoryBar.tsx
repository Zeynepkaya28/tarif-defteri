import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES, CATEGORY_EMOJI, type Category } from '../lib/types';

type Value = Category | null;
const ITEMS: { value: Value; label: string; emoji: string }[] = [
  { value: null, label: 'Tümü', emoji: '✨' },
  ...CATEGORIES.map((c) => ({ value: c, label: c, emoji: CATEGORY_EMOJI[c] })),
];

/**
 * "Liquid glass" kategori barı: buzlu cam zemin + seçili kategoriye akarak kayan,
 * yolda uzayıp sıkışan jelimsi vurgu. İki katman (hızlı ana damla + gecikmeli kuyruk)
 * SVG "goo" filtresiyle tek bir sıvı gibi birleşir.
 */
export default function CategoryBar({ value, onChange }: { value: Value; onChange: (v: Value) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [rect, setRect] = useState({ x: 0, w: 0 });
  const [squish, setSquish] = useState(0);
  const index = ITEMS.findIndex((i) => i.value === value);

  const measure = useCallback(() => {
    const b = btns.current[index];
    if (b) setRect({ x: b.offsetLeft, w: b.offsetWidth });
  }, [index]);

  useLayoutEffect(() => {
    measure();
    const b = btns.current[index];
    b?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [index, measure]);

  const select = (v: Value) => {
    if (v === value) return;
    setSquish((s) => s + 1);
    onChange(v);
  };

  // Her geçişte farklı dizi → framer animasyonu yeniden oynatır
  const squashY = squish % 2 ? [1, 0.78, 1.06, 1] : [1, 0.79, 1.06, 1];
  const stretchX = squish % 2 ? [1, 1.18, 0.97, 1] : [1, 1.17, 0.97, 1];

  return (
    <nav aria-label="Kategoriler" className="liquid-glass no-scrollbar relative overflow-x-auto rounded-full">
      <div ref={wrap} role="tablist" className="relative inline-flex min-w-full gap-1 p-1.5">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ filter: 'url(#goo)' }}>
          {/* gecikmeli kuyruk: ana damlanın arkasından akar, araya köprü kurar */}
          <motion.div
            className="absolute bottom-1.5 top-1.5 rounded-full bg-tomato/90"
            initial={false}
            animate={{ x: rect.x + rect.w * 0.15, width: rect.w * 0.7 }}
            transition={{ type: 'spring', stiffness: 120, damping: 16, mass: 1.1 }}
          />
          <motion.div
            className="liquid-pill absolute bottom-1.5 top-1.5 rounded-full"
            initial={false}
            animate={{ x: rect.x, width: rect.w, scaleY: squashY, scaleX: stretchX }}
            transition={{
              x: { type: 'spring', stiffness: 380, damping: 30 },
              width: { type: 'spring', stiffness: 380, damping: 30 },
              scaleY: { duration: 0.55, ease: 'easeOut' },
              scaleX: { duration: 0.55, ease: 'easeOut' },
            }}
          />
        </div>
        {ITEMS.map((it, i) => {
          const active = i === index;
          return (
            <button
              key={it.label}
              ref={(el) => (btns.current[i] = el)}
              role="tab"
              aria-selected={active}
              onClick={() => select(it.value)}
              className={`relative z-10 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-colors duration-300 ${
                active ? 'text-white' : 'text-ink/75 hover:text-ink dark:text-cream/75 dark:hover:text-cream'
              }`}
            >
              <span aria-hidden>{it.emoji}</span>
              {it.label}
            </button>
          );
        })}
      </div>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
    </nav>
  );
}
