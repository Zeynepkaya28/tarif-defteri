import type { SortKey } from '../lib/types';

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'popular', label: 'En çok beğenilen' },
  { value: 'newest', label: 'En yeni' },
  { value: 'oldest', label: 'En eski' },
];

export default function SearchSort({
  search,
  onSearch,
  sort,
  onSort,
}: {
  search: string;
  onSearch: (s: string) => void;
  sort: SortKey;
  onSort: (s: SortKey) => void;
}) {
  return (
    <div className="flex gap-2 sm:gap-3">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Tarif ara</span>
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-ink/40 dark:text-cream/40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Tarif ya da malzeme ara…"
          className="field w-full rounded-full py-3 pl-11 pr-3"
          enterKeyHint="search"
        />
      </label>
      <label className="relative w-[10.25rem] shrink-0 sm:w-56">
        <span className="sr-only">Sıralama</span>
        <select value={sort} onChange={(e) => onSort(e.target.value as SortKey)} className="field w-full appearance-none rounded-full py-3 pl-3.5 pr-8 text-sm font-semibold sm:text-base">
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </label>
    </div>
  );
}
