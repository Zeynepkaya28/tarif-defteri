import { useRef, useState } from 'react';
import { animate, motion, useMotionValue, type PanInfo } from 'framer-motion';
import { photoUrl } from '../lib/supabase';

/**
 * Kart üstü fotoğraf karuseli: fareyle sürükleyerek, tekerlek/trackpad ile yatay kaydırarak
 * ya da mobilde parmakla değiştirilir. Sürükleme sırasında kartın tıklanmasını engeller.
 */
export default function PhotoCarousel({
  photos,
  alt,
  className = '',
  onDragStateChange,
}: {
  photos: string[];
  alt: string;
  className?: string;
  onDragStateChange?: (dragging: boolean) => void;
}) {
  const [index, setIndex] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const wheelLock = useRef(0);
  const urls = photos.map((p) => photoUrl(p)).filter(Boolean) as string[];
  const n = urls.length;

  const go = (i: number) => {
    const next = Math.max(0, Math.min(n - 1, i));
    setIndex(next);
    const w = box.current?.offsetWidth ?? 0;
    animate(x, -next * w, { type: 'spring', stiffness: 300, damping: 32 });
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const w = box.current?.offsetWidth ?? 1;
    const swipe = Math.abs(info.offset.x) > w * 0.18 || Math.abs(info.velocity.x) > 400;
    go(swipe ? index + (info.offset.x < 0 ? 1 : -1) : index);
    setTimeout(() => onDragStateChange?.(false), 0);
  };

  const onWheel = (e: React.WheelEvent) => {
    if (n < 2 || Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 8) return;
    const now = Date.now();
    if (now - wheelLock.current < 450) return;
    wheelLock.current = now;
    go(index + (e.deltaX > 0 ? 1 : -1));
  };

  if (!n) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-saffron/30 to-tomato/30 text-5xl ${className}`} aria-label="Fotoğraf yok">
        🍽️
      </div>
    );
  }

  return (
    <div ref={box} className={`group/car relative overflow-hidden ${className}`} onWheel={onWheel}>
      <motion.div
        className="flex h-full touch-pan-y"
        style={{ x, width: `${n * 100}%` }}
        drag={n > 1 ? 'x' : false}
        dragConstraints={box}
        dragElastic={0.12}
        dragMomentum={false}
        onDragStart={() => onDragStateChange?.(true)}
        onDragEnd={onDragEnd}
      >
        {urls.map((u, i) => (
          <img
            key={u}
            src={u}
            alt={`${alt} – fotoğraf ${i + 1}`}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="h-full select-none object-cover"
            style={{ width: `${100 / n}%` }}
          />
        ))}
      </motion.div>

      {n > 1 && (
        <>
          <button
            type="button"
            aria-label="Önceki fotoğraf"
            onClick={(e) => {
              e.stopPropagation();
              go(index - 1);
            }}
            className={`car-btn left-2 ${index === 0 ? 'invisible' : ''}`}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Sonraki fotoğraf"
            onClick={(e) => {
              e.stopPropagation();
              go(index + 1);
            }}
            className={`car-btn right-2 ${index === n - 1 ? 'invisible' : ''}`}
          >
            ›
          </button>
          <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1.5">
            {urls.map((u, i) => (
              <button
                key={u}
                type="button"
                aria-label={`${i + 1}. fotoğraf`}
                onClick={(e) => {
                  e.stopPropagation();
                  go(i);
                }}
                className={`h-1.5 rounded-full bg-white shadow transition-all ${i === index ? 'w-5 opacity-100' : 'w-1.5 opacity-60'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
