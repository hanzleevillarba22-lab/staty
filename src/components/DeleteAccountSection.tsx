import React, { useState } from 'react';
import { AlertCircle, Loader2, ShieldAlert } from 'lucide-react';
import { profileApi } from '../lib/api.ts';

interface DeleteAccountSectionProps {
  onDeleted: () => void;
}

export const DeleteAccountSection: React.FC<DeleteAccountSectionProps> = ({ onDeleted }) => {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await profileApi.deleteAccount(password, confirmText);
      onDeleted();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to delete your account right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/60 p-6 space-y-4">
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Privacy and Data Deletion
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Your passwords are stored in hashed form, and only you can open your projects, datasets, analyses,
            reports, and AI conversations. You can delete your account and every saved file that belongs to it. This
            cannot be undone.
          </p>
        </div>
      </div>

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="min-h-[44px] px-5 py-2 rounded-xl border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-semibold cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/40"
        >
          Delete my account and data
        </button>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          {err && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 px-4 py-2.5 text-sm text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{err}</span>
            </div>
          )}
          <div>
            <label htmlFor="delete-password" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Your password
            </label>
            <input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="delete-confirm" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Type DELETE to confirm
            </label>
            <input
              id="delete-confirm"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={busy || !password || confirmText !== 'DELETE'}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Permanently delete</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setPassword('');
                setConfirmText('');
                setErr(null);
              }}
              className="min-h-[44px] px-5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
