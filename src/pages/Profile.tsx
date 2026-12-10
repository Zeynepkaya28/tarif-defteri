import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Avatar from '../components/ChefAvatar';
import RecipeCard from '../components/RecipeCard';
import EmptyState from '../components/EmptyState';
import NotebookSection from '../components/NotebookSection';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { compressPhoto, fetchExplore, fetchProfileByUsername, friendlyError, updateProfile, uploadPhoto } from '../lib/api';
import type { Profile as P, Recipe } from '../lib/types';

export default function Profile() {
  const { username = '' } = useParams();
  const { userId, refreshProfile, signOut } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState<P | null | undefined>(undefined);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [tab, setTab] = useState<'tarifler' | 'defter'>('tarifler');
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProfile(undefined);
    fetchProfileByUsername(username).then((p) => {
      setProfile(p);
      setDisplayName(p?.display_name ?? '');
      if (p) fetchExplore({ category: null, search: '', sort: 'newest', page: 0, authorId: p.id }).then((r) => setRecipes(r.items));
    });
  }, [username]);

  if (profile === undefined) return <div className="grid h-64 place-items-center text-ink/50">Yükleniyor…</div>;
  if (profile === null)
    return (
      <div className="px-4 py-16">
        <EmptyState emoji="🕵️" title="Böyle bir kullanıcı yok">
          @{username} adında bir şef bulamadık.
        </EmptyState>
      </div>
    );

  const isMe = profile.id === userId;
  const canSeeBook = isMe || profile.notebook_is_public;
  const name = profile.display_name || profile.username;

  const onAvatar = async (f: File | undefined) => {
    if (!f || !userId) return;
    try {
      const small = await compressPhoto(f);
      const path = await uploadPhoto(userId, small);
      await updateProfile(userId, { avatar_url: path });
      setProfile({ ...profile, avatar_url: path });
      refreshProfile();
      toast('Profil fotoğrafın güncellendi');
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  const saveName = async () => {
    if (!userId) return;
    try {
      await updateProfile(userId, { display_name: displayName.trim() || null });
      setProfile({ ...profile, display_name: displayName.trim() || null });
      setEditing(false);
      refreshProfile();
    } catch (e) {
      toast(friendlyError(e), 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="card flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
        <div className="relative">
          <Avatar url={profile.avatar_url} name={profile.username} className="h-24 w-24" />
          {isMe && (
            <>
              <button onClick={() => fileRef.current?.click()} className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-tomato text-white shadow" aria-label="Profil fotoğrafını değiştir">
                📷
              </button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => onAvatar(e.target.files?.[0])} />
            </>
          )}
        </div>
        <div className="flex-1">
          {editing ? (
            <div className="flex gap-2">
              <input className="field flex-1 rounded-full px-4 py-2" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Görünen ad" maxLength={60} />
              <button className="btn-primary" onClick={saveName}>
                Kaydet
              </button>
            </div>
          ) : (
            <h1 className="text-3xl font-black">
              {name}
              {isMe && (
                <button onClick={() => setEditing(true)} className="ml-2 align-middle text-sm font-bold text-tomato" aria-label="Adı düzenle">
                  ✎
                </button>
              )}
            </h1>
          )}
          <p className="font-semibold text-olive dark:text-saffron">@{profile.username}</p>
          <p className="mt-1 text-sm text-ink/60 dark:text-cream/60">
            {recipes.length} açık tarif · Defter {profile.notebook_is_public ? 'herkese açık' : 'gizli'}
          </p>
        </div>
        {isMe && (
          <button onClick={signOut} className="btn-secondary text-sm">
            Çıkış yap
          </button>
        )}
      </header>

      <div className="mt-8 flex gap-2" role="tablist">
        {(['tarifler', 'defter'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 font-bold transition ${tab === t ? 'bg-ink text-cream dark:bg-cream dark:text-ink' : 'bg-ink/5 dark:bg-cream/10'}`}
          >
            {t === 'tarifler' ? 'Paylaştığı tarifler' : 'Tarif defteri'}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'tarifler' ? (
          recipes.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recipes.map((r, i) => (
                <RecipeCard key={r.id} recipe={r} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState emoji="🥄" title="Henüz açık tarif yok">
              {isMe ? 'Tarif ekleyip “Herkese açık paylaş”ı seçtiğinde burada görünür.' : 'Bu şef henüz bir tarif paylaşmadı.'}
            </EmptyState>
          )
        ) : canSeeBook ? (
          <NotebookSection userId={profile.id} ownerName={name} isMine={isMe} />
        ) : (
          <EmptyState emoji="🔒" title="Bu defter gizli">
            {name} defterini yalnızca kendisi görebilir.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
