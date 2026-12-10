import { motion } from 'framer-motion';

export default function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-ink/5 p-4 dark:bg-cream/5">
      <span>
        <span className="block font-bold">{label}</span>
        {hint && <span className="block text-sm text-ink/60 dark:text-cream/60">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? 'bg-olive' : 'bg-ink/20 dark:bg-cream/20'}`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-1 h-6 w-6 rounded-full bg-white shadow"
          style={{ left: checked ? 'calc(100% - 1.75rem)' : '0.25rem' }}
        />
      </button>
    </label>
  );
}
