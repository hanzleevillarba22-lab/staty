import fs from 'node:fs';
import { Router } from 'express';
import { db } from '../db.ts';
import { type AuthenticatedRequest, requireAuth } from '../middleware/auth.ts';
import {
  hashPassword,
  sanitizeText,
  validatePasswordStrength,
  verifyPassword,
} from '../security.ts';
import { isSmtpConfigured } from './auth.ts';

const router = Router();

router.patch('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const fullName = sanitizeText(req.body?.fullName, 120);
  if (fullName.length < 2) {
    res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    return;
  }

  db.prepare(
    `UPDATE users SET full_name = ?, updated_at = datetime('now') WHERE id = ?`,
  ).run(fullName, req.user!.id);

  const updated = db
    .prepare(
      `SELECT id, full_name, username, email, avatar_url, theme_preference, notifications_enabled, created_at
       FROM users WHERE id = ?`,
    )
    .get(req.user!.id);

  res.json({ user: updated });
});

router.post('/password', requireAuth, (req: AuthenticatedRequest, res) => {
  const currentPassword =
    typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword =
    typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const confirmPassword =
    typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

  const userRow = db
    .prepare('SELECT password_hash FROM users WHERE id = ?')
    .get(req.user!.id) as { password_hash: string } | undefined;

  if (!userRow || !verifyPassword(currentPassword, userRow.password_hash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  const pwError = validatePasswordStrength(newPassword);
  if (pwError) {
    res.status(400).json({ error: pwError });
    return;
  }

  if (newPassword !== confirmPassword) {
    res.status(400).json({ error: 'New passwords do not match.' });
    return;
  }

  const newHash = hashPassword(newPassword);
  db.prepare(
    `UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`,
  ).run(newHash, req.user!.id);

  res.json({ ok: true, message: 'Password updated successfully.' });
});

const CHIBI_KEYS = ['g', 'hs', 'hc', 'sk', 'of', 'oc', 'ac', 'bg'];

router.patch('/avatar', requireAuth, (req: AuthenticatedRequest, res) => {
  const raw = req.body?.avatar;
  let value: string | null = null;

  if (raw === null || raw === undefined || raw === '') {
    value = null;
  } else if (typeof raw === 'string' && raw.startsWith('chibi:') && raw.length < 300) {
    try {
      const parsed = JSON.parse(raw.slice(6)) as Record<string, unknown>;
      const clean: Record<string, number> = {};
      for (const key of CHIBI_KEYS) {
        const n = Number(parsed?.[key]);
        if (!Number.isInteger(n) || n < 0 || n > 20) throw new Error('bad value');
        clean[key] = n;
      }
      value = 'chibi:' + JSON.stringify(clean);
    } catch {
      res.status(400).json({ error: 'That avatar is not valid.' });
      return;
    }
  } else if (typeof raw === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(raw)) {
    if (raw.length > 180_000) {
      res.status(400).json({ error: 'That photo is too large. Please choose a smaller image.' });
      return;
    }
    value = raw;
  } else {
    res.status(400).json({ error: 'That picture is not valid.' });
    return;
  }

  db.prepare(`UPDATE users SET avatar_url = ?, updated_at = datetime('now') WHERE id = ?`).run(
    value,
    req.user!.id,
  );

  const updated = db
    .prepare(
      `SELECT id, full_name, username, email, avatar_url, theme_preference, notifications_enabled, created_at
       FROM users WHERE id = ?`,
    )
    .get(req.user!.id);

  res.json({ user: updated });
});

router.post('/delete-account', requireAuth, (req: AuthenticatedRequest, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const confirm = typeof req.body?.confirm === 'string' ? req.body.confirm : '';

  if (confirm !== 'DELETE') {
    res.status(400).json({ error: 'Type DELETE to confirm.' });
    return;
  }

  const userRow = db
    .prepare('SELECT password_hash FROM users WHERE id = ?')
    .get(req.user!.id) as { password_hash: string } | undefined;

  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    res.status(401).json({ error: 'Password is incorrect.' });
    return;
  }

  // Remove generated report files from disk, then the account (all related data is deleted with it).
  const files = db
    .prepare('SELECT file_path FROM generated_reports WHERE user_id = ?')
    .all(req.user!.id) as Array<{ file_path: string }>;
  for (const f of files) {
    try {
      fs.rmSync(f.file_path, { force: true });
    } catch {
      // ignore files that are already gone
    }
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(req.user!.id);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true });
});

router.patch('/settings', requireAuth, (req: AuthenticatedRequest, res) => {
  const theme = req.body?.themePreference === 'dark' ? 'dark' : 'light';
  const notifications = req.body?.notificationsEnabled ? 1 : 0;

  db.prepare(
    `UPDATE users
     SET theme_preference = ?, notifications_enabled = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).run(theme, notifications, req.user!.id);

  const updated = db
    .prepare(
      `SELECT id, full_name, username, email, avatar_url, theme_preference, notifications_enabled, created_at
       FROM users WHERE id = ?`,
    )
    .get(req.user!.id);

  res.json({ user: updated });
});

router.get('/status', requireAuth, (_req: AuthenticatedRequest, res) => {
  const geminiConfigured = Boolean(
    process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
  );
  res.json({
    aiConfigured: geminiConfigured,
    smtpConfigured: isSmtpConfigured(),
    databaseEngine: 'SQLite (WAL)',
  });
});

export default router;
