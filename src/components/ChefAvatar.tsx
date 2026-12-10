import { photoUrl } from '../lib/supabase';

/** Varsayılan profil: yüzü olmayan anonim siluet + beyaz şef şapkası */
export function ChefSilhouette({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Varsayılan şef avatarı">
      <rect width="64" height="64" fill="#f2a541" />
      <rect width="64" height="64" fill="url(#avbg)" />
      <defs>
        <linearGradient id="avbg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6b85c" />
          <stop offset="1" stopColor="#e4572e" />
        </linearGradient>
      </defs>
      {/* omuzlar */}
      <path d="M10 64c0-12 10-19 22-19s22 7 22 19z" fill="#3a2f28" />
      {/* baş (yüzsüz) */}
      <circle cx="32" cy="35" r="10" fill="#3a2f28" />
      {/* şef şapkası */}
      <g>
        <rect x="22" y="22" width="20" height="7" rx="1.5" fill="#ffffff" stroke="#e7e1d8" strokeWidth="0.8" />
        <path
          d="M21 23c-4.5 0-7-3.6-6-7.2 1-3.4 4.8-4.8 7.6-3.4C23.8 8.6 27.6 6.5 32 6.5s8.2 2.1 9.4 5.9c2.8-1.4 6.6 0 7.6 3.4 1 3.6-1.5 7.2-6 7.2z"
          fill="#ffffff"
          stroke="#e7e1d8"
          strokeWidth="0.8"
        />
        <path d="M27 22v-5M32 22v-6M37 22v-5" stroke="#ebe5dc" strokeWidth="1" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function Avatar({ url, name, className = 'h-10 w-10' }: { url?: string | null; name?: string | null; className?: string }) {
  const src = photoUrl(url);
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-full ring-2 ring-white/70 dark:ring-white/10 ${className}`}>
      {src ? (
        <img src={src} alt={name ? `${name} profil fotoğrafı` : 'Profil fotoğrafı'} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <ChefSilhouette className="h-full w-full" />
      )}
    </span>
  );
}
