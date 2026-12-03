import fs from 'node:fs';

/**
 * Cloud persistence for the SQLite database.
 *
 * Render's free plan wipes local files whenever the app restarts or redeploys, which
 * made accounts disappear. This module keeps a private copy of the database in
 * Supabase Storage:
 *   - on startup it downloads the saved copy BEFORE the database is opened,
 *   - while running it uploads a fresh copy a few seconds after any change,
 *   - on shutdown it uploads one last copy.
 *
 * Required environment variables (if missing, the app still runs, but data is local only):
 *   SUPABASE_URL          e.g. https://abcdxyz.supabase.co
 *   SUPABASE_SERVICE_KEY  the service_role secret key (keep private)
 *   SUPABASE_BUCKET       optional, defaults to "statlytics-backup" (must be a PRIVATE bucket)
 */

const MAIN_OBJECT = 'statlytics.db';
const PREVIOUS_OBJECT = 'statlytics-previous.db';
const CHECK_INTERVAL_MS = 15_000;

interface SnapshotDb {
  serialize(): Buffer;
  prepare(sql: string): { get(): unknown };
}

function cfg() {
  return {
    url: (process.env.SUPABASE_URL ?? '').trim().replace(/\/+$/, ''),
    key: (process.env.SUPABASE_SERVICE_KEY ?? '').trim(),
    bucket: (process.env.SUPABASE_BUCKET ?? '').trim() || 'statlytics-backup',
    retryMs: Number(process.env.CLOUD_SYNC_RETRY_MS ?? 3000),
  };
}

export function isCloudSyncConfigured(): boolean {
  const c = cfg();
  return Boolean(c.url && c.key);
}

function objectUrl(name: string): string {
  const c = cfg();
  return `${c.url}/storage/v1/object/${encodeURIComponent(c.bucket)}/${encodeURIComponent(name)}`;
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const { key } = cfg();
  // New-style keys (sb_secret_...) are not JWTs and go in the apikey header only.
  // Legacy service_role keys are JWTs and are sent as a Bearer token as well.
  if (key.startsWith('sb_')) return { apikey: key, ...extra };
  return { Authorization: `Bearer ${key}`, apikey: key, ...extra };
}

async function uploadObject(name: string, data: Buffer): Promise<void> {
  const res = await fetch(objectUrl(name), {
    method: 'POST',
    headers: authHeaders({ 'x-upsert': 'true', 'Content-Type': 'application/octet-stream' }),
    body: data,
  });
  if (!res.ok) {
    throw new Error(`Upload failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let cloudReady = false; // only true after we know it is safe to upload
let needsInitialUpload = false;
let lastSyncedChanges = -1;
let uploading = false;
let timer: NodeJS.Timeout | null = null;
let syncedDb: SnapshotDb | null = null;

/**
 * Must run before the database file is opened.
 * Throws if the cloud copy exists but cannot be read, so an empty database
 * can never overwrite the saved one.
 */
export async function restoreDatabaseFromCloud(dbPath: string): Promise<void> {
  if (!isCloudSyncConfigured()) {
    console.warn(
      '[cloud-sync] SUPABASE_URL / SUPABASE_SERVICE_KEY not set. Data is stored locally only and will be lost on restart.',
    );
    return;
  }

  if (fs.existsSync(dbPath) && fs.statSync(dbPath).size > 0) {
    console.log('[cloud-sync] Local database found, skipping restore.');
    cloudReady = true;
    return;
  }

  let lastError = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(objectUrl(MAIN_OBJECT), { headers: authHeaders() });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(dbPath, buf);
        for (const ext of ['-wal', '-shm']) {
          if (fs.existsSync(dbPath + ext)) fs.rmSync(dbPath + ext);
        }
        console.log(`[cloud-sync] Restored database from cloud (${buf.length} bytes).`);
        cloudReady = true;
        // Keep one older copy as a safety net.
        uploadObject(PREVIOUS_OBJECT, buf).catch(() => undefined);
        return;
      }
      const body = await res.text();
      if (/bucket not found/i.test(body)) {
        throw new Error(
          `Supabase bucket "${cfg().bucket}" was not found. Create a private bucket with that name.`,
        );
      }
      if ((res.status === 400 || res.status === 404) && /not.?found/i.test(body)) {
        console.log('[cloud-sync] No saved database in the cloud yet. Starting fresh.');
        cloudReady = true;
        needsInitialUpload = true;
        return;
      }
      lastError = `HTTP ${res.status}: ${body.slice(0, 200)}`;
    } catch (err) {
      if (err instanceof Error && /bucket/i.test(err.message) && /not found/i.test(err.message)) throw err;
      lastError = err instanceof Error ? err.message : String(err);
    }
    console.warn(`[cloud-sync] Restore attempt ${attempt}/3 failed: ${lastError}`);
    if (attempt < 3) await sleep(cfg().retryMs);
  }
  throw new Error(`Cloud restore failed, refusing to start with an empty database. ${lastError}`);
}

function readTotalChanges(db: SnapshotDb): number {
  const row = db.prepare('SELECT total_changes() AS c').get() as { c: number };
  return Number(row.c);
}

async function flush(force: boolean): Promise<void> {
  if (!cloudReady || !syncedDb || uploading) return;
  const current = readTotalChanges(syncedDb);
  if (!force && current === lastSyncedChanges && !needsInitialUpload) return;
  uploading = true;
  try {
    await uploadObject(MAIN_OBJECT, syncedDb.serialize());
    lastSyncedChanges = current;
    needsInitialUpload = false;
  } catch (err) {
    console.error('[cloud-sync] Upload failed, will retry:', err instanceof Error ? err.message : err);
  } finally {
    uploading = false;
  }
}

export function startCloudSync(db: SnapshotDb): void {
  if (!isCloudSyncConfigured() || !cloudReady) return;
  syncedDb = db;
  lastSyncedChanges = needsInitialUpload ? -1 : readTotalChanges(db);
  timer = setInterval(() => void flush(false), CHECK_INTERVAL_MS);
  timer.unref();
  console.log('[cloud-sync] Cloud backup is active.');
}

/** Upload the latest copy right away (used when the server is shutting down). */
export async function flushDatabaseToCloud(): Promise<void> {
  if (timer) clearInterval(timer);
  await flush(true);
}
