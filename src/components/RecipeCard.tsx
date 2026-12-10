import { forwardRef, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PhotoCarousel from './PhotoCarousel';
import HeartButton from './HeartButton';
import { CATEGORY_EMOJI, recipePhotos, type Category, type Recipe } from '../lib/types';

export function shortCategory(c: string | null) {
  return c ? c.replace(' Tarifleri', '') : 'Diğer';
}

const RecipeCard = forwardRef<HTMLElement, { recipe: Recipe; index?: number }>(function RecipeCard({ recipe, index = 0 }, ref) {
  const navigate = useNavigate();
  const location = useLocation();
  const dragging = useRef(false);

  const open = () => {
    if (dragging.current) return;
    navigate(`/tarif/${recipe.id}`, { state: { background: location } });
  };

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: Math.min(index, 8) * 0.04, type: 'spring', stiffness: 220, damping: 24 }}
      whileHover={{ y: -4 }}
      onClick={open}
      onKeyDown={(e) => e.key === 'Enter' && open()}
      tabIndex={0}
      role="link"
      aria-label={`${recipe.title} tarifini aç`}
      className="card group flex cursor-pointer flex-col overflow-hidden"
    >
      <div className="relative">
        <PhotoCarousel
          photos={recipePhotos(recipe)}
          alt={recipe.title}
          className="aspect-[4/3] w-full"
          onDragStateChange={(d) => (dragging.current = d)}
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-xs font-bold text-ink shadow backdrop-blur dark:bg-black/60 dark:text-cream">
          {CATEGORY_EMOJI[recipe.category as Category] ?? '🍽️'} {shortCategory(recipe.category)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 text-lg font-extrabold leading-tight">{recipe.title}</h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/60 dark:text-cream/60">
          {recipe.prep_minutes != null && <span>⏱ {recipe.prep_minutes} dk</span>}
          {recipe.username && (
            <Link
              to={`/u/${recipe.username}`}
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-olive hover:underline dark:text-saffron"
            >
              @{recipe.username}
            </Link>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-ink/5 pt-2 dark:border-cream/10">
          <HeartButton recipeId={recipe.id} count={recipe.like_count ?? 0} />
          <span className="text-xs font-semibold text-ink/40 transition group-hover:text-tomato dark:text-cream/40">Tarife git →</span>
        </div>
      </div>
    </motion.article>
  );
});

export default RecipeCard;
