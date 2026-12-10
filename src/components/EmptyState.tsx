import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export default function EmptyState({ emoji, title, children, action }: { emoji: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-ink/10 px-6 py-12 text-center dark:border-cream/10"
    >
      <motion.span
        className="text-6xl"
        animate={{ rotate: [0, -8, 8, -4, 0], y: [0, -6, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.5 }}
        aria-hidden
      >
        {emoji}
      </motion.span>
      <h3 className="text-xl font-extrabold">{title}</h3>
      {children && <p className="text-ink/60 dark:text-cream/60">{children}</p>}
      {action}
    </motion.div>
  );
}
