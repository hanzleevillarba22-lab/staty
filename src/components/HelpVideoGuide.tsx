import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  FileText,
  FolderKanban,
  Menu,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { NavRoute, StatyExpression, StatyGesture } from '../types/index.ts';
import { assistantApi } from '../lib/api.ts';
import { StatyMascot } from './StatyMascot.tsx';
import { WaveCanvas } from './WaveCanvas.tsx';

interface HelpVideoGuideProps {
  onNavigate: (route: NavRoute, contextLabel?: string) => void;
}

interface Scene {
  title: string;
  line: string;
  expression: StatyExpression;
  gesture: StatyGesture;
  route: NavRoute | null;
  cta: string;
}

const SCENE_MS = 7000; // minimum time a scene stays when there is no voice
const HOLD_MS = 800; // short pause after STATY finishes a sentence

const SCENES: Scene[] = [
  { title: 'Welcome', line: "Hi, I'm STATY! Tap the three lines at the top left to open the menu. Every page of the app is there.", expression: 'greeting', gesture: 'wave-wink', route: null, cta: '' },
  { title: '1. Project', line: "First, make a project. It is a folder for one study, like 'Study Habits of Grade 11'.", expression: 'happy', gesture: 'nod', route: 'projects', cta: 'Open Projects' },
  { title: '2. Data', line: 'Next, add your data. Upload an Excel or CSV file, or type it in. Not sure how it should look? Download a sample file below.', expression: 'explaining', gesture: 'nod', route: 'data-analysis', cta: 'Open Data Analysis' },
  { title: '3. Check', line: 'Then I check your data. If a cell is empty, I will tell you in simple words what to fix.', expression: 'thinking', gesture: 'tilt', route: 'data-analysis', cta: 'Open Data Analysis' },
  { title: '4. Test', line: 'Now pick a test. Not sure which one? Tap Get Test Recommendation and I will choose for you.', expression: 'explaining', gesture: 'nod', route: 'statistical-tests', cta: 'Open Statistical Tests' },
  { title: '5. Result', line: 'Here is your result in plain words. A small p-value, under 0.05, means the groups really are different.', expression: 'excited', gesture: 'bounce', route: 'statistical-tests', cta: 'Open Statistical Tests' },
  { title: '6. Report', line: 'Finally, save your findings as a report. You can download it and share it.', expression: 'success', gesture: 'nod', route: 'reports', cta: 'Open Reports' },
  { title: 'Need help?', line: 'Stuck at any time? Tap Ask STATY at the bottom right of the screen. I am always here to help!', expression: 'greeting', gesture: 'wave-wink', route: 'ai-assistant', cta: 'Open AI Assistant' },
];

const MENU_ITEMS = ['Dashboard', 'Research Projects', 'Data Analysis', 'Statistical Tests', 'Reports', 'AI Assistant', 'Help & Guide'];

const pop = { type: 'spring' as const, stiffness: 220, damping: 18 };

/* ---------- Small illustrated scenes (all animate on their own) ---------- */

const SceneMenu: React.FC = () => (
  <div className="w-full max-w-[290px] rounded-2xl border border-white/10 bg-[#0B1324]/90 p-3">
    <div className="flex items-center gap-2.5">
      <motion.div
        animate={{ scale: [1, 1.18, 1], boxShadow: ['0 0 0 0 rgba(59,130,246,.6)', '0 0 0 10px rgba(59,130,246,0)', '0 0 0 0 rgba(59,130,246,0)'] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="grid h-9 w-9 place-items-center rounded-lg bg-[#2563EB]"
      >
        <Menu className="h-5 w-5 text-white" />
      </motion.div>
      <span className="text-sm font-bold text-white">Menu</span>
    </div>
    <div className="mt-2.5 space-y-1">
      {MENU_ITEMS.map((t, i) => (
        <motion.div
          key={t}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 + i * 0.13, duration: 0.4 }}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${i === 0 ? 'bg-[#2563EB] text-white' : 'bg-white/5 text-slate-300'}`}
        >
          {t}
        </motion.div>
      ))}
    </div>
  </div>
);

const SceneProject: React.FC = () => (
  <div className="w-full max-w-[290px] rounded-2xl border border-white/10 bg-[#0B1324]/90 p-4 text-center">
    <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={pop} className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#8b5cf6]">
      <FolderKanban className="h-8 w-8 text-white" />
    </motion.div>
    <p className="mt-3 text-xs text-slate-400">Project name</p>
    <div className="mx-auto mt-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-left text-sm font-semibold text-white">
      <motion.span initial={{ width: 0 }} animate={{ width: 'auto' }} transition={{ delay: 0.7, duration: 1.8, ease: 'linear' }} className="inline-block overflow-hidden whitespace-nowrap align-bottom">
        Study Habits of Grade 11
      </motion.span>
    </div>
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.7 }} className="mt-3 rounded-xl bg-[#2563EB] py-2 text-sm font-bold text-white">
      Create project
    </motion.div>
  </div>
);

const SceneData: React.FC = () => (
  <div className="w-full max-w-[290px] rounded-2xl border border-white/10 bg-[#0B1324]/90 p-4">
    <div className="relative rounded-xl border-2 border-dashed border-sky-400/50 p-3 text-center">
      <Upload className="mx-auto h-6 w-6 text-sky-300" />
      <p className="mt-1 text-xs text-slate-300">Drop your file here</p>
      <motion.div
        initial={{ y: -90, rotate: -12, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 120, damping: 12 }}
        className="mx-auto mt-2 w-fit rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300"
      >
        scores.xlsx
      </motion.div>
    </div>
    <div className="mt-3 grid grid-cols-3 gap-1 text-center text-[11px] font-semibold">
      {['StudentID', 'Hours', 'Score'].map((h) => <span key={h} className="rounded bg-white/10 py-1 text-slate-200">{h}</span>)}
      {[['1', '4', '78'], ['2', '2', '65'], ['3', '6', '91']].flatMap((r, i) =>
        r.map((c, j) => (
          <motion.span key={`${i}-${j}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 + i * 0.35 + j * 0.08 }} className="rounded bg-white/5 py-1 text-slate-300">
            {c}
          </motion.span>
        )),
      )}
    </div>
  </div>
);

const SceneCheck: React.FC = () => (
  <div className="w-full max-w-[290px] space-y-2 rounded-2xl border border-white/10 bg-[#0B1324]/90 p-4">
    {[
      { t: 'StudentID', ok: true },
      { t: 'StudyHours', ok: true },
      { t: 'ExamScore', ok: false },
    ].map((r, i) => (
      <motion.div
        key={r.t}
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 + i * 0.7 }}
        className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${r.ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}
      >
        {r.ok ? <Check className="h-4 w-4 shrink-0" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}
        <span className="min-w-0">{r.t}{!r.ok && <span className="block text-[11px] font-medium">2 empty cells. Fill them in or remove the rows.</span>}</span>
      </motion.div>
    ))}
  </div>
);

const SceneTest: React.FC = () => (
  <div className="w-full max-w-[290px] space-y-2 rounded-2xl border border-white/10 bg-[#0B1324]/90 p-4">
    {['Compare 3 or more groups', 'Compare 2 groups', 'Before and after'].map((t, i) => (
      <motion.div
        key={t}
        initial={{ opacity: 0, y: 14 }}
        animate={i === 1 ? { opacity: 1, y: 0, scale: [1, 1, 1.05], borderColor: ['rgba(255,255,255,.12)', 'rgba(255,255,255,.12)', '#3B82F6'] } : { opacity: 1, y: 0 }}
        transition={{ delay: 0.4 + i * 0.25, duration: i === 1 ? 2.6 : 0.4, times: i === 1 ? [0, 0.6, 1] : undefined }}
        className="relative rounded-xl border bg-white/5 px-3 py-3 text-sm font-semibold text-slate-100"
        style={{ borderColor: 'rgba(255,255,255,.12)' }}
      >
        {t}
        {i === 1 && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 2.8, ...pop }} className="absolute -top-2 right-2 rounded-full bg-[#fb923c] px-2 py-0.5 text-[10px] font-extrabold text-[#2a1200]">
            Recommended
          </motion.span>
        )}
      </motion.div>
    ))}
  </div>
);

const SceneResult: React.FC = () => (
  <div className="w-full max-w-[290px] rounded-2xl border border-white/10 bg-[#0B1324]/90 p-4">
    <div className="flex h-24 items-end gap-3 px-2">
      {[40, 65, 52, 88].map((h, i) => (
        <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 0.4 + i * 0.2, duration: 0.8, ease: 'easeOut' }} className="flex-1 rounded-t-lg bg-gradient-to-t from-[#2563EB] to-sky-300" />
      ))}
    </div>
    <motion.p initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.8, ...pop }} className="mt-3 text-center font-mono text-xl font-bold text-white">
      p = 0.012
    </motion.p>
    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }} className="mt-1 text-center text-xs font-semibold text-emerald-300">
      The groups are really different.
    </motion.p>
  </div>
);

const SceneReport: React.FC = () => (
  <div className="w-full max-w-[290px] rounded-2xl border border-white/10 bg-[#0B1324]/90 p-4">
    <div className="mx-auto w-[78%] rounded-lg bg-white p-3 shadow-xl">
      <FileText className="h-5 w-5 text-[#2563EB]" />
      {[100, 85, 95, 60].map((w, i) => (
        <motion.div key={i} initial={{ width: 0 }} animate={{ width: `${w}%` }} transition={{ delay: 0.5 + i * 0.45, duration: 0.5 }} className="mt-2 h-2 rounded bg-slate-300" />
      ))}
    </div>
    <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ delay: 2.6, duration: 1.2, repeat: Infinity }} className="mx-auto mt-3 w-fit rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-bold text-white">
      Download report
    </motion.div>
  </div>
);

const SceneAsk: React.FC = () => (
  <div className="relative h-[210px] w-full max-w-[290px] overflow-hidden rounded-2xl border border-white/10 bg-[#0B1324]/90 p-4">
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white">
      How do I read this result?
    </motion.div>
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8 }} className="mt-2 w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-white/10 px-3 py-2 text-xs text-slate-100">
      A small p-value means a real difference. Yours is 0.012, so you are good!
    </motion.div>
    <motion.div
      animate={{ y: [0, -5, 0], boxShadow: ['0 0 0 0 rgba(59,130,246,.55)', '0 0 0 12px rgba(59,130,246,0)', '0 0 0 0 rgba(59,130,246,0)'] }}
      transition={{ duration: 1.8, repeat: Infinity }}
      className="absolute bottom-3 right-3 flex items-center gap-2 rounded-2xl border border-white/15 bg-[#0F1B35] px-3 py-2"
    >
      <MessageCircle className="h-5 w-5 text-sky-300" />
      <span className="text-xs font-bold text-white">Ask STATY</span>
    </motion.div>
  </div>
);

const SCENE_VIEWS: React.FC[] = [SceneMenu, SceneProject, SceneData, SceneCheck, SceneTest, SceneResult, SceneReport, SceneAsk];

/* ---------- Voice: always the same STATY voice used in the AI chat ---------- */
// Clips are requested one at a time (never in a burst), retried if the service is busy,
// and saved on this device so the guide sounds the same and starts instantly next time.

const hashText = (t: string) => {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
};

const openClipDb = (): Promise<IDBDatabase | null> =>
  new Promise((resolve) => {
    try {
      const req = indexedDB.open('staty-guide-voice', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('clips');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

const readClip = async (key: string): Promise<string | null> => {
  const db = await openClipDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const q = db.transaction('clips').objectStore('clips').get(key);
      q.onsuccess = () => resolve((q.result as string | undefined) ?? null);
      q.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
};

const writeClip = async (key: string, value: string): Promise<void> => {
  const db = await openClipDb();
  if (!db) return;
  try {
    db.transaction('clips', 'readwrite').objectStore('clips').put(value, key);
  } catch {
    /* saving is optional */
  }
};

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

let voiceNotConfigured = false;
let lastVoiceError = '';
let lastApiAt = 0;
const MIN_GAP_MS = 6000; // never ask the voice service faster than this

// Ready-made clips (public/guide-voice/step-1.wav ...) need no voice service at all.
async function loadStatic(i: number): Promise<string | null> {
  try {
    const r = await fetch(`/guide-voice/step-${i + 1}.wav`);
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('audio')) return null;
    return URL.createObjectURL(await r.blob());
  } catch {
    return null;
  }
}

async function fetchClip(i: number): Promise<string | null> {
  const fixed = await loadStatic(i);
  if (fixed) return fixed;
  const key = `v1-${i}-${hashText(SCENES[i].line)}`;
  const saved = await readClip(key);
  if (saved) return saved;
  if (voiceNotConfigured) {
    lastVoiceError = 'the AI is not set up yet';
    return null;
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const wait = lastApiAt + MIN_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastApiAt = Date.now();
    try {
      const r = await assistantApi.speakText(SCENES[i].line);
      const url = `data:${r.mimeType};base64,${r.audioBase64}`;
      void writeClip(key, url);
      lastVoiceError = '';
      return url;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      lastVoiceError = msg.slice(0, 140) || 'no answer from the voice service';
      if (/not configured/i.test(msg)) {
        voiceNotConfigured = true;
        return null;
      }
      if (attempt === 0) await sleep(4000);
    }
  }
  return null;
}

const clipPromises = new Map<number, Promise<string | null>>();
const clipResolvers = new Map<number, (v: string | null) => void>();
const clipQueue: number[] = [];
let clipBusy = false;

async function pumpClips(): Promise<void> {
  if (clipBusy) return;
  const i = clipQueue.shift();
  if (i === undefined) return;
  clipBusy = true;
  const url = await fetchClip(i);
  clipBusy = false;
  if (url === null) clipPromises.delete(i); // allow a fresh try later
  const done = clipResolvers.get(i);
  clipResolvers.delete(i);
  done?.(url);
  void pumpClips();
}

function loadVoice(i: number, urgent = false): Promise<string | null> {
  let p = clipPromises.get(i);
  if (!p) {
    p = new Promise<string | null>((resolve) => clipResolvers.set(i, resolve));
    clipPromises.set(i, p);
    if (urgent) clipQueue.unshift(i);
    else clipQueue.push(i);
    void pumpClips();
  } else if (urgent) {
    const at = clipQueue.indexOf(i);
    if (at > 0) {
      clipQueue.splice(at, 1);
      clipQueue.unshift(i);
    }
  }
  return p;
}

const readingTime = (text: string) => Math.max(SCENE_MS, text.length * 65);

/* ---------- Owner tool: save the 8 voice clips once, so nobody ever waits for the voice service ---------- */
// Open the Help page with ?guidevoice=export at the end of the web address to see this panel.
const VoiceExport: React.FC = () => {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [err, setErr] = useState('');

  const saveAll = async () => {
    setBusy(true);
    setErr('');
    setDone(0);
    for (let i = 0; i < SCENES.length; i++) {
      const url = await loadVoice(i, true);
      if (!url) {
        setErr(`Step ${i + 1} could not be made (${lastVoiceError || 'unknown reason'}). Wait a minute and tap again.`);
        break;
      }
      const a = document.createElement('a');
      a.href = url;
      a.download = `step-${i + 1}.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setDone(i + 1);
      await sleep(900);
    }
    setBusy(false);
  };

  return (
    <div className="mt-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-100">
      <p className="font-bold">Owner tool: save STATY's voice files</p>
      <p className="mt-1 text-amber-100/90">
        This makes the 8 voice clips once and downloads them (step-1.wav to step-8.wav). Upload them to the folder
        public/guide-voice on GitHub and the guide will play them instantly for everyone.
      </p>
      <button
        type="button"
        onClick={saveAll}
        disabled={busy}
        className="mt-3 min-h-[44px] rounded-xl bg-amber-300 px-4 font-bold text-[#2a1a00] disabled:opacity-50 cursor-pointer"
      >
        {busy ? `Making clips... ${done} of ${SCENES.length}` : 'Make and download all 8 clips'}
      </button>
      {done === SCENES.length && !busy && <p className="mt-2 font-semibold text-emerald-200">All 8 clips downloaded.</p>}
      {err && <p className="mt-2 font-semibold text-red-200">{err}</p>}
    </div>
  );
};

/* ---------- The player ---------- */

export const HelpVideoGuide: React.FC<HelpVideoGuideProps> = ({ onNavigate }) => {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [voice, setVoice] = useState(true);
  const [preparing, setPreparing] = useState(false);
  const [timerMode, setTimerMode] = useState(false);
  const [note, setNote] = useState<'' | 'text' | 'tap'>('');
  const [reason, setReason] = useState('');

  const run = useRef(0); // changes whenever a scene is restarted or stopped, so old callbacks go quiet
  const idxRef = useRef(0);
  const playingRef = useRef(false);
  const voiceRef = useRef(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const modeRef = useRef<'none' | 'audio' | 'timer'>('none');
  const holdTimer = useRef<number | null>(null);
  const holdingRef = useRef(false);
  const elapsedRef = useRef(0);

  const scene = SCENES[idx];
  const View = SCENE_VIEWS[idx];
  const showExport = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('guidevoice') === 'export';

  const setPlay = (v: boolean) => {
    playingRef.current = v;
    setPlaying(v);
  };

  const stopAll = () => {
    run.current += 1;
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    holdingRef.current = false;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    modeRef.current = 'none';
    setTimerMode(false);
    setPreparing(false);
  };

  // Called when STATY has completely finished the current scene. Only then do we move on.
  const completeScene = (my: number) => {
    if (my !== run.current) return;
    setProgress(1);
    holdingRef.current = true;
    const advance = () => {
      if (my !== run.current) return;
      holdingRef.current = false;
      if (idxRef.current < SCENES.length - 1) {
        startScene(idxRef.current + 1);
      } else {
        setPlay(false);
        setFinished(true);
      }
    };
    if (playingRef.current) holdTimer.current = window.setTimeout(advance, HOLD_MS);
  };

  const startTimer = (my: number) => {
    if (my !== run.current) return;
    modeRef.current = 'timer';
    elapsedRef.current = 0;
    setTimerMode(true);
  };

  const runVoice = async (i: number, my: number) => {
    if (!voiceRef.current) {
      startTimer(my);
      return;
    }
    setPreparing(true);
    const url = await loadVoice(i, true);
    if (my !== run.current) return;
    setPreparing(false);
    if (url && i + 1 < SCENES.length) void loadVoice(i + 1); // prepare the next step while this one plays
    if (!url) {
      // Never switch to a different voice: show the text at reading speed instead.
      setReason(lastVoiceError);
      setNote('text');
      startTimer(my);
      return;
    }
    const a = new Audio(url);
    audioRef.current = a;
    modeRef.current = 'audio';
    a.ontimeupdate = () => {
      if (my === run.current && a.duration) setProgress(Math.min(1, a.currentTime / a.duration));
    };
    a.onended = () => completeScene(my);
    a.onerror = () => {
      if (my !== run.current) return;
      audioRef.current = null;
      setNote('text');
      startTimer(my);
    };
    if (playingRef.current) {
      try {
        await a.play();
      } catch {
        if (my === run.current) {
          setPlay(false);
          setNote('tap'); // the phone asked for a tap before sound can play
        }
      }
    }
  };

  const startScene = (i: number) => {
    stopAll();
    const my = run.current;
    idxRef.current = i;
    setIdx(i);
    setProgress(0);
    setFinished(false);
    setNote('');
    void runVoice(i, my);
  };

  const begin = (i: number) => {
    setStarted(true);
    setPlay(true);
    startScene(i);
  };

  const pause = () => {
    setPlay(false);
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
    if (audioRef.current) audioRef.current.pause();
  };

  const resume = () => {
    setPlay(true);
    setNote('');
    if (!holdingRef.current) {
      if (audioRef.current && !audioRef.current.ended) void audioRef.current.play().catch(() => undefined);
    }
    if (holdingRef.current) {
      const my = run.current;
      holdTimer.current = window.setTimeout(() => {
        if (my !== run.current) return;
        holdingRef.current = false;
        if (idxRef.current < SCENES.length - 1) startScene(idxRef.current + 1);
        else {
          setPlay(false);
          setFinished(true);
        }
      }, 300);
    }
  };

  const toggleVoice = () => {
    const next = !voice;
    setVoice(next);
    voiceRef.current = next;
    if (next) voiceNotConfigured = false;
    if (started && !finished) startScene(idxRef.current);
  };

  // Silent fallback: a calm reading-time clock (only used when no voice can play)
  useEffect(() => {
    if (!timerMode || !playing) return;
    const my = run.current;
    const total = readingTime(SCENES[idxRef.current].line);
    const id = window.setInterval(() => {
      if (my !== run.current) return;
      elapsedRef.current += 100;
      setProgress(Math.min(1, elapsedRef.current / total));
      if (elapsedRef.current >= total) {
        window.clearInterval(id);
        completeScene(my);
      }
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerMode, playing, idx]);

  useEffect(() => () => stopAll(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const len = scene.line.length;
  const chars = !started || reduce ? len : preparing ? 0 : Math.ceil(Math.min(1, progress * 1.05) * len);
  const shown = scene.line.slice(0, chars);
  const expression: StatyExpression = preparing ? 'processing' : scene.expression;

  const ctl =
    'min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default';

  return (
    <section
      aria-label="Video guide: how to use STATLYTICS"
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#070B1A] text-white shadow-[0_30px_70px_-30px_rgba(23,59,117,0.7)]"
    >
      <WaveCanvas intensity={0.5} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(100% 60% at 50% 110%,rgba(251,146,60,.18),transparent 60%),radial-gradient(80% 50% at 50% 0%,rgba(59,130,246,.22),transparent 60%)' }}
      />

      <div className="relative p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-sky-300">VIDEO GUIDE · ABOUT 1 MINUTE</p>
            <h2 className="font-display text-xl font-bold sm:text-2xl">How to use STATLYTICS</h2>
          </div>
          <button type="button" onClick={toggleVoice} className={`${ctl} gap-2 px-3 text-xs font-semibold`} aria-pressed={voice}>
            {voice ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{voice ? 'STATY voice on' : 'Voice off'}</span>
          </button>
        </div>

        {/* Screen */}
        <div className="relative grid gap-4 rounded-2xl border border-white/10 bg-black/25 p-4 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div className="order-1 md:order-2 flex min-h-[250px] items-center justify-center" style={{ perspective: 900 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={reduce ? false : { opacity: 0, rotateY: -38, x: 50, scale: 0.9 }}
                animate={{ opacity: 1, rotateY: -8, x: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, rotateY: 30, x: -40, scale: 0.92 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="flex w-full justify-center"
              >
                <View />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="order-2 md:order-1 flex flex-col items-center gap-3 text-center md:items-start md:text-left">
            <motion.div animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }} style={{ filter: 'drop-shadow(0 16px 24px rgba(0,0,0,.55))' }}>
              <StatyMascot variant="full" expression={expression} gesture={scene.gesture} size="lg" interactive={false} />
            </motion.div>
            <div className="relative w-full rounded-2xl rounded-tl-sm border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="text-[11px] font-bold tracking-wider text-[#facc15]">STATY · {scene.title.toUpperCase()}</p>
              <span key={idx} className="sr-only" aria-live="polite">{scene.line}</span>
              <p className="mt-1 min-h-[96px] text-base leading-relaxed text-slate-50 sm:text-[17px]" aria-hidden="true">
                {preparing ? <span className="text-sm text-slate-300">STATY is getting ready to speak…</span> : shown}
                {started && !preparing && chars < len && <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-sky-300 align-middle" />}
              </p>
            </div>
            <div className="min-h-[20px] text-xs text-slate-400" aria-live="polite">
              {note === 'text' && (
                <>
                  <p>STATY's voice could not load, so this step is text only.{reason ? ` (${reason})` : ''}</p>
                  <button
                    type="button"
                    onClick={() => {
                      clipPromises.delete(idxRef.current);
                      voiceNotConfigured = false;
                      startScene(idxRef.current);
                    }}
                    className="mt-1 min-h-[44px] rounded-lg border border-white/15 px-3 font-semibold text-sky-300 hover:bg-white/10 cursor-pointer"
                  >
                    Try the voice again
                  </button>
                </>
              )}
              {note === 'tap' && 'Tap Play to hear STATY.'}
            </div>
          </div>

          {!started && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#05060f]/80 p-4 text-center backdrop-blur-sm">
              <button
                type="button"
                onClick={() => begin(0)}
                className="grid h-20 w-20 place-items-center rounded-full bg-white text-[#0a0f24] shadow-[0_0_0_10px_rgba(255,255,255,.12)] transition-transform hover:scale-105 cursor-pointer"
                aria-label="Play the video guide"
              >
                <Play className="ml-1 h-9 w-9" />
              </button>
              <p className="font-display text-lg font-bold">Watch the guide</p>
              <p className="max-w-xs text-sm text-slate-300">STATY will talk you through each step, from the menu to your finished report. Turn your sound on.</p>
            </div>
          )}
        </div>

        {/* Progress and controls */}
        <div className="mt-4 flex gap-1.5" role="tablist" aria-label="Guide steps">
          {SCENES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === idx}
              aria-label={`Go to ${s.title}`}
              onClick={() => begin(i)}
              className="relative h-6 flex-1 cursor-pointer"
            >
              <span className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-white/15">
                <span
                  className="block h-full origin-left rounded-full bg-gradient-to-r from-[#3B82F6] via-[#8b5cf6] to-[#fb923c]"
                  style={{ transform: `scaleX(${i < idx ? 1 : i === idx ? progress : 0})` }}
                />
              </span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" className={ctl} onClick={() => begin(idx - 1)} disabled={idx === 0} aria-label="Previous step">
            <SkipBack className="h-5 w-5" />
          </button>
          {finished ? (
            <button type="button" className={`${ctl} gap-2 px-4 font-semibold`} onClick={() => begin(0)}>
              <RotateCcw className="h-5 w-5" />
              <span>Watch again</span>
            </button>
          ) : (
            <button
              type="button"
              className={`${ctl} gap-2 px-4 font-semibold`}
              onClick={() => (!started ? begin(0) : playing ? pause() : resume())}
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              <span>{playing ? 'Pause' : 'Play'}</span>
            </button>
          )}
          <button type="button" className={ctl} onClick={() => begin(idx + 1)} disabled={idx === SCENES.length - 1} aria-label="Next step">
            <SkipForward className="h-5 w-5" />
          </button>
          <span className="ml-1 text-xs text-slate-300">
            Step {idx + 1} of {SCENES.length}
          </span>
          {scene.route && (
            <button
              type="button"
              onClick={() => onNavigate(scene.route as NavRoute, 'Video guide')}
              className="ml-auto min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              <span>{scene.cta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
        {showExport && <VoiceExport />}
      </div>
    </section>
  );
};
