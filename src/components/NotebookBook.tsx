import { forwardRef, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import HTMLFlipBookRaw from 'react-pageflip';
import { useLocation, useNavigate } from 'react-router-dom';
import { photoUrl } from '../lib/supabase';
import { CATEGORY_EMOJI, recipePhotos, type Category, type Recipe } from '../lib/types';
import { prefersReducedMotion } from '../lib/perf';
import { shortCategory } from './RecipeCard';

// react-pageflip'in tip tanımları tüm seçenekleri zorunlu kılıyor
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const HTMLFlipBook = HTMLFlipBookRaw as unknown as ComponentType<any>;

interface PageFlipApi {
  flipNext: (corner?: 'top' | 'bottom') => void;
  flipPrev: (corner?: 'top' | 'bottom') => void;
  getCurrentPageIndex: () => number;
  getPageCount: () => number;
}

const Page = forwardRef<HTMLDivElement, { children: ReactNode; hard?: boolean; className?: string }>(({ children, hard, className = '' }, ref) => (
  <div ref={ref} data-density={hard ? 'hard' : 'soft'} className={`book-page ${hard ? 'book-cover' : ''} ${className}`}>
    {children}
  </div>
));
Page.displayName = 'Page';

function RecipePage({ recipe, n, onOpen }: { recipe: Recipe; n: number; onOpen: () => void }) {
  const photo = photoUrl(recipePhotos(recipe)[0]);
  return (
    <div className="flex h-full flex-col p-5 sm:p-6">
      <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-[#9a7b5b]">
        <span>
          {CATEGORY_EMOJI[recipe.category as Category] ?? '🍽️'} {shortCategory(recipe.category)}
        </span>
        <span>No. {n}</span>
      </div>
      {photo && (
        <div className="relative mb-3 aspect-[16/10] shrink-0 overflow-hidden rounded-md shadow-md ring-4 ring-white [transform:rotate(-1.2deg)]">
          <img src={photo} alt={recipe.title} className="h-full w-full object-cover" loading="lazy" draggable={false} />
          <span className="tape" aria-hidden />
        </div>
      )}
      <h3 className="font-hand text-2xl font-black leading-tight text-[#3b2a1d] sm:text-[1.7rem]">{recipe.title}</h3>
      <p className="mb-2 text-xs text-[#7d6550]">
        {recipe.prep_minutes != null && <>⏱ {recipe.prep_minutes} dk · </>}
        {recipe.servings != null && <>{recipe.servings} kişilik · </>}
        {recipe.username && <>@{recipe.username}</>}
      </p>
      <div className="min-h-0 flex-1 overflow-hidden text-[13px] leading-snug text-[#3b2a1d]">
        <p className="font-bold">Malzemeler</p>
        <ul className="mb-2 list-inside list-disc columns-2 gap-3">
          {recipe.ingredients.slice(0, 10).map((x, i) => (
            <li key={i} className="truncate">
              {x}
            </li>
          ))}
        </ul>
        <p className="font-bold">Yapılışı</p>
        <ol className="list-inside list-decimal space-y-0.5">
          {recipe.steps.slice(0, 5).map((x, i) => (
            <li key={i} className="line-clamp-2">
              {x}
            </li>
          ))}
        </ol>
      </div>
      <button
        type="button"
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
        className="mt-2 self-end rounded-full bg-[#3b2a1d] px-3 py-1 text-xs font-bold text-[#fbf3e4]"
      >
        Tarifin tamamı →
      </button>
    </div>
  );
}

/**
 * Gerçek kitap gibi tarif defteri. Her tekerlek hareketi / kaydırma bir sayfa çevirir.
 * Kapakta kullanıcının adı ve "Tarif Defteri" yazar; her iç sayfada bir tarif.
 */
export default function NotebookBook({ ownerName, recipes }: { ownerName: string; recipes: Recipe[] }) {
  const book = useRef<{ pageFlip: () => PageFlipApi } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const lock = useRef(0);
  const navigate = useNavigate();
  const location = useLocation();
  const [page, setPage] = useState(0);
  const [dims, setDims] = useState({ w: 380, h: 540, portrait: false });
  const reduced = prefersReducedMotion();

  // Ekrana göre sayfa boyutu: dar ekranda tek sayfa (portre)
  useEffect(() => {
    const calc = () => {
      const vw = Math.min(window.innerWidth, 1100);
      const portrait = vw < 760;
      const w = portrait ? Math.min(vw - 40, 420) : Math.min((vw - 80) / 2, 440);
      setDims({ w: Math.round(w), h: Math.round(w * 1.42), portrait });
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  const api = () => book.current?.pageFlip();

  const onWheel = useCallback((e: WheelEvent) => {
    const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(delta) < 4) return;
    e.preventDefault();
    const now = Date.now();
    if (now - lock.current < 700) return; // her hareket tek sayfa
    lock.current = now;
    if (delta > 0) api()?.flipNext('bottom');
    else api()?.flipPrev('bottom');
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [onWheel]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') api()?.flipNext();
      if (e.key === 'ArrowLeft') api()?.flipPrev();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  const open = (id: string) => navigate(`/tarif/${id}`, { state: { background: location } });

  // Ön kapak + iç kapak + tarifler (+ gerekirse boş sayfa) + arka kapak → çift sayı
  const pages: ReactNode[] = [
    <Page key="cover" hard>
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="mb-6 h-px w-24 bg-[#e9c98f]/60" />
        <p className="text-sm font-bold uppercase tracking-[0.35em] text-[#e9c98f]">{ownerName}</p>
        <h2 className="mt-3 font-display text-5xl leading-none text-[#fbf3e4] sm:text-6xl">Tarif Defteri</h2>
        <div className="mt-6 h-px w-24 bg-[#e9c98f]/60" />
        <p className="mt-8 text-xs text-[#e9c98f]/80">{recipes.length} tarif</p>
      </div>
    </Page>,
    <Page key="inner">
      <div className="flex h-full flex-col justify-center p-8 text-[#3b2a1d]">
        <p className="font-hand text-3xl">Bu defter</p>
        <p className="font-hand text-4xl font-black">{ownerName}</p>
        <p className="font-hand text-2xl">mutfağına aittir.</p>
        <p className="mt-8 text-sm text-[#7d6550]">Sayfaları çevirmek için kaydır, sürükle ya da ok tuşlarını kullan.</p>
      </div>
    </Page>,
    ...recipes.map((r, i) => (
      <Page key={r.id}>
        <RecipePage recipe={r} n={i + 1} onOpen={() => open(r.id)} />
      </Page>
    )),
  ];
  if (pages.length % 2 === 1)
    pages.push(
      <Page key="blank">
        <div className="grid h-full place-items-center font-hand text-2xl text-[#b59a7c]">Afiyet olsun!</div>
      </Page>,
    );
  pages.push(
    <Page key="back" hard>
      <div className="grid h-full place-items-center font-display text-3xl text-[#e9c98f]/70">✦</div>
    </Page>,
  );

  const total = pages.length;

  return (
    <div className="flex flex-col items-center">
      <div ref={box} className="book-stage relative flex w-full justify-center py-4" aria-label={`${ownerName} tarif defteri`}>
        <HTMLFlipBook
          key={`${dims.w}-${dims.portrait}-${recipes.length}`}
          ref={book}
          width={dims.w}
          height={dims.h}
          size="fixed"
          minWidth={240}
          maxWidth={480}
          minHeight={340}
          maxHeight={700}
          showCover
          usePortrait={dims.portrait}
          drawShadow
          maxShadowOpacity={0.55}
          flippingTime={reduced ? 250 : 900}
          mobileScrollSupport
          swipeDistance={24}
          clickEventForward
          useMouseEvents
          showPageCorners={!reduced}
          startPage={0}
          startZIndex={0}
          autoSize={false}
          disableFlipByClick={false}
          onFlip={(e: { data: number }) => setPage(e.data)}
          className="book-shadow"
          style={{}}
        >
          {pages}
        </HTMLFlipBook>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <button className="btn-secondary px-4" onClick={() => api()?.flipPrev()} disabled={page === 0} aria-label="Önceki sayfa">
          ‹
        </button>
        <span className="min-w-24 text-center text-sm font-bold tabular-nums text-ink/60 dark:text-cream/60">
          {page + 1} / {total}
        </span>
        <button className="btn-secondary px-4" onClick={() => api()?.flipNext()} disabled={page >= total - 1} aria-label="Sonraki sayfa">
          ›
        </button>
      </div>
    </div>
  );
}
