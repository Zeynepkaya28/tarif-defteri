import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { isLowEndDevice, prefersReducedMotion } from '../lib/perf';
import { LETTER_PHOTOS } from '../data/letterPhotos';

const HeroScene = lazy(() => import('./HeroScene'));

const WORDS = ['TARİF', 'DEFTERİ'];

/**
 * Açılış ekranı: arkada three.js sahnesi, önde her harfinin içinde farklı bir yemek
 * fotoğrafı görünen başlık. Fare/parmak hareketi hem 3D kamerayı hem harf katmanını kaydırır.
 */
export default function Hero() {
  const reduced = useMemo(prefersReducedMotion, []);
  const lowEnd = useMemo(isLowEndDevice, []);
  const show3D = !lowEnd;
  const ref = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const titleX = useTransform(sx, (v) => v * -18);
  const titleY = useTransform(sy, (v) => v * -12);
  const rotY = useTransform(sx, (v) => v * 6);
  const rotX = useTransform(sy, (v) => v * -6);
  const glowX = useTransform(sx, (v) => `${50 + v * 30}%`);
  const glowY = useTransform(sy, (v) => `${45 + v * 25}%`);
  const glow = useTransform(
    [glowX, glowY],
    ([x, y]: string[]) =>
      `radial-gradient(60% 55% at ${x} ${y}, rgba(242,165,65,.35), transparent 70%), radial-gradient(50% 50% at 15% 85%, rgba(228,87,46,.18), transparent 70%)`,
  );

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    };
    const leave = () => {
      mx.set(0);
      my.set(0);
    };
    // Telefonda eğim de paralaks yaratsın
    const tilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      mx.set(Math.max(-1, Math.min(1, e.gamma / 30)));
      my.set(Math.max(-1, Math.min(1, (e.beta - 45) / 30)));
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    window.addEventListener('deviceorientation', tilt);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      window.removeEventListener('deviceorientation', tilt);
    };
  }, [mx, my, reduced]);

  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(t);
  }, []);

  let letterIndex = 0;

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[62vh] items-center justify-center overflow-hidden md:min-h-[78vh]"
      style={{ perspective: 900 }}
    >
      {/* Arka plan: sıcak ışık + 3D sahne (düşük performansta sadece gradyan) */}
      <motion.div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{ background: glow }}
      />
      {show3D ? (
        <div className="absolute inset-0 -z-10 opacity-90">
          <Suspense fallback={null}>
            <HeroScene reduced={reduced} />
          </Suspense>
        </div>
      ) : (
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="blob left-[8%] top-[18%] h-28 w-28 bg-tomato/40" />
          <div className="blob right-[10%] top-[30%] h-20 w-20 bg-saffron/50 [animation-delay:-3s]" />
          <div className="blob bottom-[12%] left-[40%] h-24 w-24 bg-olive/40 [animation-delay:-6s]" />
        </div>
      )}

      <motion.div style={{ x: titleX, y: titleY, rotateX: rotX, rotateY: rotY }} className="px-4 text-center [transform-style:preserve-3d]">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-3 text-xs font-extrabold uppercase tracking-[0.35em] text-tomato md:text-sm"
        >
          Paylaş · Beğen · Defterine ekle
        </motion.p>
        <h1 className="font-display leading-[0.86] tracking-tight" aria-label="Tarif Defteri">
          {WORDS.map((word) => (
            <span key={word} className="block whitespace-nowrap" aria-hidden>
              {[...word].map((ch) => {
                const i = letterIndex++;
                return (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 40, rotateX: -60 }}
                    animate={ready ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
                    transition={{ delay: 0.08 + i * 0.05, type: 'spring', stiffness: 140, damping: 14 }}
                    whileHover={reduced ? undefined : { y: -8, scale: 1.06 }}
                    className="photo-letter inline-block text-[19vw] md:text-[12.5vw] lg:text-[10.5rem]"
                    style={{
                      backgroundImage: `url("${LETTER_PHOTOS[i % LETTER_PHOTOS.length]}")`,
                      animationDelay: `${-i * 1.7}s`,
                    }}
                  >
                    {ch}
                  </motion.span>
                );
              })}
            </span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mx-auto mt-4 max-w-md text-sm text-ink/70 dark:text-cream/70 md:text-base"
        >
          Türk mutfağının en sevilen tarifleri, kendi elinden çıkanlar ve beğendiğin her şey tek bir defterde.
        </motion.p>
      </motion.div>
    </section>
  );
}
