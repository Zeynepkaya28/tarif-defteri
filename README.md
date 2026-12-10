# Tarif Defteri

Web + Android tarif paylaşım uygulaması. React + TypeScript + Vite + Tailwind, Capacitor (Android),
react-pageflip (defter), three.js / @react-three/fiber (açılış sahnesi), framer-motion, Supabase.

**Canlı site:** https://tarif-defteri-3dsl.netlify.app

## Yayınlama (Netlify)

Site Netlify'da `tarif-defteri-3dsl` projesi olarak yayında. Derleme ayarları `netlify.toml` içinde
(`npm run build` → `dist/`, tek sayfa uygulama yönlendirmesi). Netlify'da şu ortam değişkenleri tanımlı:
`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

Google girişi için Supabase → Authentication → URL Configuration'da hem **Site URL** hem
**Redirect URLs** alanına `https://tarif-defteri-3dsl.netlify.app` eklenmeli.

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/
```

`.env` içinde Supabase URL'si ve publishable anahtar var (`.env.example` aynı değerleri taşır).

## Android

```bash
npm run build
npx cap sync android
npx cap open android   # Android Studio'da açar → Run ▶
```

Gerekenler: Android Studio (SDK + JDK 17 ile gelir). Google ile giriş için uygulama
`com.tarifdefteri.app://auth-callback` adresine geri döner (AndroidManifest'te tanımlı).

## Supabase panelinde yapılacaklar (bir kez)

1. **Authentication → Providers → Google**: aç, Google Cloud'dan aldığın Client ID / Secret'ı gir.
2. **Authentication → URL Configuration → Redirect URLs**: şunları ekle
   - `http://localhost:5173` (geliştirme)
   - yayınladığın web adresi (ör. `https://tarifdefteri.example.com`)
   - `com.tarifdefteri.app://auth-callback` (Android)
3. **Site URL**'yi web adresin yap (e-posta doğrulama bağlantıları oraya gider).

## Veritabanına eklenenler (`supabase/migrations/`)

Mevcut tablolar yeniden oluşturulmadı; yalnızca eklemeler yapıldı:

| Dosya | Ne yapar |
|---|---|
| `20261210_01_photos_likes_polls.sql` | `recipes.photo_paths` (çoklu fotoğraf), beğeni gizliliği (herkes yalnız kendi beğenisini okur, sayılar `recipe_like_count` ile), `toggle_like` (beğen + deftere ekle / ikisini geri al), anket tabloları + RLS, `poll_option_counts`, `create_poll` |
| `20261210_02_seed.sql` | 3 örnek şef (şifresiz, giriş yapılamaz) + 20 tarif + örnek anket. `supabase/seed/recipes.mjs` ile üretilir |
| `20261210_03_grants.sql` | `anon` / `authenticated` rollerine gereken tablo yetkileri; istemci rollerinden TRUNCATE kaldırıldı; `explore_recipes` görünümüne arama sütunu |

Örnek tarif fotoğrafları Wikimedia Commons'tan (CC lisanslı) bağlantı olarak kullanılıyor.

## Kalite notları

- `prefers-reduced-motion` açıkken framer-motion animasyonları ve CSS animasyonları kısılır; 3D sahne az nesneyle ve sabit kamerayla çizilir.
- Düşük performanslı cihazda (≤4 çekirdek, ≤3 GB bellek, veri tasarrufu ya da WebGL yok) 3D sahne yerine hafif CSS arka planı gösterilir.
- Kimin neyi beğendiği / neye oy verdiği API'den de okunamaz (RLS); yalnızca toplamlar döner.
