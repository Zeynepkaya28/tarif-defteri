import { useEffect, useState } from 'react';
import { AnimatePresence, Reorder, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Switch from '../components/Switch';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { compressPhoto, createRecipe, friendlyError, MAX_PHOTO_BYTES, PHOTO_TYPES, uploadPhoto } from '../lib/api';
import { CATEGORIES, CATEGORY_EMOJI } from '../lib/types';

interface Row {
  id: string;
  text: string;
}
interface Pic {
  id: string;
  file: File;
  url: string;
}
const row = (text = ''): Row => ({ id: crypto.randomUUID(), text });
const MAX_PHOTOS = 6;

export default function AddRecipe() {
  const { userId, requireAuth, loading } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState<Row[]>([row(), row()]);
  const [steps, setSteps] = useState<Row[]>([row()]);
  const [minutes, setMinutes] = useState('');
  const [servings, setServings] = useState('');
  const [pics, setPics] = useState<Pic[]>([]);
  const [isPublic, setIsPublic] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!loading && !userId) requireAuth();
  }, [loading, userId, requireAuth]);

  useEffect(() => () => pics.forEach((p) => URL.revokeObjectURL(p.url)), [pics]);

  if (!userId)
    return (
      <div className="px-4 py-16">
        <EmptyState emoji="🧑‍🍳" title="Tarif eklemek için giriş yap" action={<button className="btn-primary" onClick={() => requireAuth()}>Giriş yap</button>} />
      </div>
    );

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const errs: string[] = [];
    const room = MAX_PHOTOS - pics.length;
    const list = [...files].slice(0, room);
    if (files.length > room) errs.push(`En fazla ${MAX_PHOTOS} fotoğraf ekleyebilirsin.`);
    setBusy('Fotoğraflar sıkıştırılıyor…');
    const added: Pic[] = [];
    for (const f of list) {
      if (!PHOTO_TYPES.includes(f.type)) {
        errs.push(`${f.name}: yalnızca JPG, PNG veya WEBP.`);
        continue;
      }
      try {
        const c = await compressPhoto(f);
        added.push({ id: crypto.randomUUID(), file: c, url: URL.createObjectURL(c) });
      } catch (e) {
        errs.push(`${f.name}: ${friendlyError(e)}`);
      }
    }
    setPics((p) => [...p, ...added]);
    setErrors(errs);
    setBusy(null);
  };

  const validate = () => {
    const e: string[] = [];
    if (!title.trim()) e.push('Başlık gerekli.');
    if (title.length > 120) e.push('Başlık en fazla 120 karakter olabilir.');
    if (!category) e.push('Bir kategori seç.');
    if (!ingredients.some((i) => i.text.trim())) e.push('En az bir malzeme ekle.');
    if (!steps.some((s) => s.text.trim())) e.push('En az bir adım ekle.');
    if (minutes && (+minutes < 0 || !Number.isInteger(+minutes))) e.push('Süre geçerli bir dakika olmalı.');
    if (servings && (+servings < 1 || !Number.isInteger(+servings))) e.push('Porsiyon en az 1 olmalı.');
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (e.length) return;
    try {
      setBusy('Fotoğraflar yükleniyor…');
      const paths: string[] = [];
      for (const p of pics) {
        if (p.file.size > MAX_PHOTO_BYTES) throw new Error('Fotoğraflardan biri 5 MB sınırını aşıyor.');
        paths.push(await uploadPhoto(userId, p.file));
      }
      setBusy('Tarif kaydediliyor…');
      const id = await createRecipe({
        author_id: userId,
        title: title.trim(),
        category,
        description: description.trim(),
        ingredients: ingredients.map((i) => i.text.trim()).filter(Boolean),
        steps: steps.map((s) => s.text.trim()).filter(Boolean),
        prep_minutes: minutes ? +minutes : null,
        servings: servings ? +servings : null,
        photo_paths: paths,
        is_public: isPublic,
      });
      toast('Tarifin kaydedildi ve defterine eklendi 🎉');
      navigate(`/tarif/${id}`, { replace: true });
    } catch (err) {
      setErrors([friendlyError(err)]);
    } finally {
      setBusy(null);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-5xl tracking-wide">YENİ TARİF</h1>
      <p className="mb-6 text-ink/60 dark:text-cream/60">Mutfağından bir lezzet paylaş.</p>

      <div className="card space-y-6 p-5 sm:p-7">
        <Field label="Başlık">
          <input className="field w-full rounded-2xl px-4 py-3" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="ör. Anneannemin Mercimek Köftesi" required />
        </Field>

        <Field label="Kategori">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${category === c ? 'bg-tomato text-white shadow-md' : 'bg-ink/5 hover:bg-ink/10 dark:bg-cream/10'}`}
              >
                {CATEGORY_EMOJI[c]} {c}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Açıklama">
          <textarea className="field min-h-24 w-full rounded-2xl px-4 py-3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Bu tarifi özel kılan ne?" />
        </Field>

        <ListEditor label="Malzemeler" placeholder="ör. 2 su bardağı kırmızı mercimek" rows={ingredients} setRows={setIngredients} numbered={false} />
        <ListEditor label="Adımlar" placeholder="Bu adımda ne yapılıyor?" rows={steps} setRows={setSteps} numbered multiline />

        <div className="grid grid-cols-2 gap-4">
          <Field label="Hazırlama süresi (dk)">
            <input className="field w-full rounded-2xl px-4 py-3" type="number" inputMode="numeric" min={0} value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="45" />
          </Field>
          <Field label="Porsiyon">
            <input className="field w-full rounded-2xl px-4 py-3" type="number" inputMode="numeric" min={1} value={servings} onChange={(e) => setServings(e.target.value)} placeholder="4" />
          </Field>
        </div>

        <Field label={`Fotoğraflar (${pics.length}/${MAX_PHOTOS})`} hint="JPG, PNG veya WEBP · yüklemeden önce sıkıştırılır · en fazla 5 MB · ilk fotoğraf kapak olur, sürükleyerek sırala">
          <Reorder.Group axis="x" values={pics} onReorder={setPics} className="flex flex-wrap gap-3">
            {pics.map((p, i) => (
              <Reorder.Item key={p.id} value={p} className="relative h-24 w-24 cursor-grab overflow-hidden rounded-2xl shadow active:cursor-grabbing">
                <img src={p.url} alt={`Fotoğraf ${i + 1}`} className="h-full w-full object-cover" draggable={false} />
                {i === 0 && <span className="absolute left-1 top-1 rounded-full bg-tomato px-2 text-[10px] font-bold text-white">Kapak</span>}
                <button
                  type="button"
                  onClick={() => setPics((x) => x.filter((y) => y.id !== p.id))}
                  aria-label="Fotoğrafı kaldır"
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-sm text-white"
                >
                  ×
                </button>
              </Reorder.Item>
            ))}
            {pics.length < MAX_PHOTOS && (
              <label className="grid h-24 w-24 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-ink/20 text-3xl text-ink/40 transition hover:border-tomato hover:text-tomato dark:border-cream/20 dark:text-cream/40">
                +
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addFiles(e.target.files)} />
              </label>
            )}
          </Reorder.Group>
        </Field>

        <Switch checked={isPublic} onChange={setIsPublic} label="Herkese açık paylaş" hint={isPublic ? 'Herkes görebilir, beğenip defterine ekleyebilir.' : 'Sadece sen görürsün; defterinde durur.'} />

        <AnimatePresence>
          {errors.length > 0 && (
            <motion.ul initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} role="alert" className="space-y-1 rounded-2xl bg-red-500/10 p-4 text-sm font-semibold text-red-600 dark:text-red-400">
              {errors.map((e) => (
                <li key={e}>• {e}</li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <button disabled={!!busy} className="btn-primary w-full py-4 text-lg">
          {busy ?? 'Tarifi kaydet'}
        </button>
      </div>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 font-extrabold">{label}</div>
      {children}
      {hint && <p className="mt-2 text-xs text-ink/50 dark:text-cream/50">{hint}</p>}
    </div>
  );
}

function ListEditor({
  label,
  placeholder,
  rows,
  setRows,
  numbered,
  multiline,
}: {
  label: string;
  placeholder: string;
  rows: Row[];
  setRows: React.Dispatch<React.SetStateAction<Row[]>>;
  numbered: boolean;
  multiline?: boolean;
}) {
  const set = (id: string, text: string) => setRows((r) => r.map((x) => (x.id === id ? { ...x, text } : x)));
  const remove = (id: string) => setRows((r) => (r.length > 1 ? r.filter((x) => x.id !== id) : r));
  const move = (i: number, d: -1 | 1) =>
    setRows((r) => {
      const j = i + d;
      if (j < 0 || j >= r.length) return r;
      const n = [...r];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  return (
    <div>
      <div className="mb-2 font-extrabold">{label}</div>
      <Reorder.Group axis="y" values={rows} onReorder={setRows} className="space-y-2">
        <AnimatePresence initial={false}>
          {rows.map((r, i) => (
            <Reorder.Item key={r.id} value={r} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} className="flex items-start gap-2">
              <span className={`mt-2.5 grid h-7 w-7 shrink-0 cursor-grab place-items-center rounded-full text-xs font-black ${numbered ? 'bg-tomato text-white' : 'bg-ink/10 dark:bg-cream/10'}`} title="Sürükleyerek sırala">
                {numbered ? i + 1 : '•'}
              </span>
              {multiline ? (
                <textarea className="field min-h-12 flex-1 rounded-2xl px-4 py-2.5" rows={2} value={r.text} onChange={(e) => set(r.id, e.target.value)} placeholder={placeholder} />
              ) : (
                <input
                  className="field flex-1 rounded-2xl px-4 py-2.5"
                  value={r.text}
                  onChange={(e) => set(r.id, e.target.value)}
                  placeholder={placeholder}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      setRows((x) => [...x.slice(0, i + 1), row(), ...x.slice(i + 1)]);
                    }
                  }}
                />
              )}
              {numbered && (
                <div className="mt-1 flex flex-col">
                  <button type="button" onClick={() => move(i, -1)} aria-label="Yukarı taşı" className="px-1 text-xs leading-none opacity-60 hover:opacity-100">
                    ▲
                  </button>
                  <button type="button" onClick={() => move(i, 1)} aria-label="Aşağı taşı" className="px-1 text-xs leading-none opacity-60 hover:opacity-100">
                    ▼
                  </button>
                </div>
              )}
              <button type="button" onClick={() => remove(r.id)} aria-label="Satırı sil" className="mt-2 grid h-8 w-8 place-items-center rounded-full text-lg text-ink/40 hover:bg-red-500/10 hover:text-red-600 dark:text-cream/40">
                ×
              </button>
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>
      <button type="button" onClick={() => setRows((r) => [...r, row()])} className="mt-2 rounded-full px-3 py-1.5 text-sm font-bold text-tomato hover:bg-tomato/10">
        + {numbered ? 'Adım ekle' : 'Malzeme ekle'}
      </button>
    </div>
  );
}
