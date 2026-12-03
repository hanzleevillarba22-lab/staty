import React, { useRef, useState } from 'react';
import { AlertCircle, Camera, CheckCircle2, Loader2, Shuffle, Trash2 } from 'lucide-react';
import { profileApi } from '../lib/api.ts';
import {
  ACCESSORIES,
  BG_COLORS,
  type ChibiConfig,
  DEFAULT_CHIBI,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFITS,
  OUTFIT_COLORS,
  SKIN_TONES,
  normalizeChibi,
  parseChibi,
  serializeChibi,
} from '../lib/chibiAvatar.ts';
import type { User } from '../types/index.ts';
import { UserAvatar } from './UserAvatar.tsx';

interface AvatarPickerProps {
  user: User;
  onUserUpdated: (user: User) => void;
}

const chip = (active: boolean) =>
  `min-h-[36px] px-3 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
    active
      ? 'bg-[#2563EB] border-[#2563EB] text-white'
      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
  }`;

const Swatches: React.FC<{
  colors: string[];
  value: number;
  onPick: (i: number) => void;
  label: string;
}> = ({ colors, value, onPick, label }) => (
  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
    {colors.map((c, i) => (
      <button
        key={c}
        type="button"
        role="radio"
        aria-checked={value === i}
        aria-label={`${label} ${i + 1}`}
        onClick={() => onPick(i)}
        className={`w-9 h-9 rounded-full border-2 cursor-pointer ${
          value === i ? 'border-[#2563EB] ring-2 ring-[#2563EB]/40' : 'border-white dark:border-slate-700'
        }`}
        style={{ backgroundColor: c }}
      />
    ))}
  </div>
);

const Group: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-2">
    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{title}</p>
    {children}
  </div>
);

// Crop to a square and shrink to 256px so the saved photo stays small.
async function fileToSquareJpeg(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('This image could not be read.'));
      el.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    const sy = (img.naturalHeight - side) / 2;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser cannot process images.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, 256, 256);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({ user, onUserUpdated }) => {
  const [tab, setTab] = useState<'chibi' | 'photo'>(
    user.avatar_url && user.avatar_url.startsWith('data:image/') ? 'photo' : 'chibi',
  );
  const [cfg, setCfg] = useState<ChibiConfig>(() => parseChibi(user.avatar_url) ?? DEFAULT_CHIBI);
  const [photo, setPhoto] = useState<string | null>(
    user.avatar_url && user.avatar_url.startsWith('data:image/') ? user.avatar_url : null,
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (patch: Partial<ChibiConfig>) => setCfg((prev) => normalizeChibi({ ...prev, ...patch }));

  const randomize = () => {
    const r = (n: number) => Math.floor(Math.random() * n);
    setCfg({
      g: r(2),
      hs: r(HAIR_STYLES.length),
      hc: r(HAIR_COLORS.length),
      sk: r(SKIN_TONES.length),
      of: r(OUTFITS.length),
      oc: r(OUTFIT_COLORS.length),
      ac: r(ACCESSORIES.length),
      bg: r(BG_COLORS.length),
    });
  };

  const save = async (value: string | null, okText: string) => {
    setSaving(true);
    setErr(null);
    setMsg(null);
    try {
      const { user: updated } = await profileApi.updateAvatar(value);
      onUserUpdated(updated);
      setMsg(okText);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to save your picture right now.');
    } finally {
      setSaving(false);
    }
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErr(null);
    setMsg(null);
    if (!file.type.startsWith('image/')) {
      setErr('Please choose an image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErr('Please choose an image smaller than 10 MB.');
      return;
    }
    try {
      setPhoto(await fileToSquareJpeg(file));
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'This image could not be read.');
    }
  };

  const previewUrl = tab === 'chibi' ? serializeChibi(cfg) : photo;

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
      <div>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Profile Picture</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Upload your photo or build your own cute chibi avatar.
        </p>
      </div>

      {err && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{err}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <div className="flex flex-col items-center gap-3">
        <UserAvatar avatarUrl={previewUrl} name={user.full_name} size={132} className="shadow-md" />
        <div className="flex gap-2">
          <button type="button" className={chip(tab === 'chibi')} onClick={() => setTab('chibi')}>
            Chibi Avatar
          </button>
          <button type="button" className={chip(tab === 'photo')} onClick={() => setTab('photo')}>
            Photo
          </button>
        </div>
      </div>

      {tab === 'chibi' ? (
        <div className="space-y-4">
          <Group title="Character">
            <div className="flex gap-2">
              <button type="button" className={chip(cfg.g === 0)} onClick={() => set({ g: 0 })}>
                Boy
              </button>
              <button type="button" className={chip(cfg.g === 1)} onClick={() => set({ g: 1 })}>
                Girl
              </button>
              <button type="button" className={`${chip(false)} inline-flex items-center gap-1.5`} onClick={randomize}>
                <Shuffle className="w-3.5 h-3.5" />
                <span>Surprise me</span>
              </button>
            </div>
          </Group>
          <Group title="Hair style">
            <div className="flex flex-wrap gap-2">
              {HAIR_STYLES.map((name, i) => (
                <button key={name} type="button" className={chip(cfg.hs === i)} onClick={() => set({ hs: i })}>
                  {name}
                </button>
              ))}
            </div>
          </Group>
          <Group title="Hair color">
            <Swatches colors={HAIR_COLORS} value={cfg.hc} onPick={(i) => set({ hc: i })} label="Hair color" />
          </Group>
          <Group title="Skin tone">
            <Swatches colors={SKIN_TONES} value={cfg.sk} onPick={(i) => set({ sk: i })} label="Skin tone" />
          </Group>
          <Group title="Outfit">
            <div className="flex flex-wrap gap-2">
              {OUTFITS.map((name, i) => (
                <button key={name} type="button" className={chip(cfg.of === i)} onClick={() => set({ of: i })}>
                  {name}
                </button>
              ))}
            </div>
          </Group>
          <Group title="Outfit color">
            <Swatches colors={OUTFIT_COLORS} value={cfg.oc} onPick={(i) => set({ oc: i })} label="Outfit color" />
          </Group>
          <Group title="Accessory">
            <div className="flex flex-wrap gap-2">
              {ACCESSORIES.map((name, i) => (
                <button key={name} type="button" className={chip(cfg.ac === i)} onClick={() => set({ ac: i })}>
                  {name}
                </button>
              ))}
            </div>
          </Group>
          <Group title="Background">
            <Swatches colors={BG_COLORS} value={cfg.bg} onPick={(i) => set({ bg: i })} label="Background" />
          </Group>
        </div>
      ) : (
        <div className="space-y-3 text-center">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Camera className="w-4 h-4" />
            <span>{photo ? 'Choose a different photo' : 'Choose a photo'}</span>
          </button>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your photo is cropped to a square and made small before it is saved.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        <button
          type="button"
          disabled={saving || (tab === 'photo' && !photo)}
          onClick={() =>
            tab === 'chibi'
              ? save(serializeChibi(cfg), 'Your chibi avatar was saved.')
              : photo && save(photo, 'Your photo was saved.')
          }
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>Save Picture</span>
        </button>
        {user.avatar_url && (
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setPhoto(null);
              void save(null, 'Your picture was removed.');
            }}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove</span>
          </button>
        )}
      </div>
    </section>
  );
};
