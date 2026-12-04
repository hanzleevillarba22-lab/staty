import React, { useCallback, useEffect, useRef, useState } from 'react';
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

const SCENE_MS = 7000;
const CHAR_MS = 36;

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

/* ---------- The player ---------- */

export const HelpVideoGuide: React.FC<HelpVideoGuideProps> = ({ onNavigate }) => {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [voice, setVoice] = useState(false);
  const spokenFor = useRef<number>(-1);

  const scene = SCENES[idx];
  const View = SCENE_VIEWS[idx];
  const finished = started && !playing && idx === SCENES.length - 1 && elapsed >= SCENE_MS;

  // Clock: advances while playing
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setElapsed((e) => e + 100), 100);
    return () => window.clearInterval(id);
  }, [playing]);

  // Move to the next scene, or stop at the end
  useEffect(() => {
    if (!playing || elapsed < SCENE_MS) return;
    if (idx < SCENES.length - 1) {
      setIdx((i) => i + 1);
      setElapsed(0);
    } else {
      setPlaying(false);
    }
  }, [elapsed, playing, idx]);

  // Optional read-aloud using the browser's built-in voice
  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }, []);

  useEffect(() => {
    if (!voice || !playing) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      return;
    }
    if (spokenFor.current !== idx) {
      spokenFor.current = idx;
      speak(scene.line);
    }
  }, [voice, playing, idx, scene.line, speak]);

  useEffect(
    () => () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    },
    [],
  );

  const goTo = (n: number) => {
    spokenFor.current = -1;
    setIdx(Math.max(0, Math.min(SCENES.length - 1, n)));
    setElapsed(0);
  };
  const start = () => {
    setStarted(true);
    spokenFor.current = -1;
    setPlaying(true);
  };
  const restart = () => {
    goTo(0);
    start();
  };

  const chars = reduce ? scene.line.length : Math.min(scene.line.length, Math.floor(elapsed / CHAR_MS));
  const shown = started ? scene.line.slice(0, chars) : scene.line;
  const progress = Math.min(1, elapsed / SCENE_MS);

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
          <button
            type="button"
            onClick={() => setVoice((v) => !v)}
            className={`${ctl} gap-2 px-3 text-xs font-semibold`}
            aria-pressed={voice}
          >
            {voice ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{voice ? 'Voice on' : 'Read aloud'}</span>
          </button>
        </div>

        {/* Screen */}
        <div className="relative grid gap-4 rounded-2xl border border-white/10 bg-black/25 p-4 md:grid-cols-[1fr_1.1fr] md:items-center">
          {/* Scene (3D) */}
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

          {/* STATY and dialogue */}
          <div className="order-2 md:order-1 flex flex-col items-center gap-3 text-center md:items-start md:text-left">
            <div className="flex items-end gap-3">
              <motion.div animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }} style={{ filter: 'drop-shadow(0 16px 24px rgba(0,0,0,.55))' }}>
                <StatyMascot variant="full" expression={scene.expression} gesture={scene.gesture} size="lg" interactive={false} />
              </motion.div>
            </div>
            <div className="relative w-full rounded-2xl rounded-tl-sm border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="text-[11px] font-bold tracking-wider text-[#facc15]">STATY · {scene.title.toUpperCase()}</p>
              <span key={idx} className="sr-only" aria-live="polite">{scene.line}</span>
              <p className="mt-1 min-h-[72px] text-base leading-relaxed text-slate-50 sm:text-[17px]" aria-hidden="true">
                {shown}
                {started && chars < scene.line.length && <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-sky-300 align-middle" />}
              </p>
            </div>
          </div>

          {/* Start overlay */}
          {!started && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-[#05060f]/80 p-4 text-center backdrop-blur-sm">
              <button
                type="button"
                onClick={start}
                className="grid h-20 w-20 place-items-center rounded-full bg-white text-[#0a0f24] shadow-[0_0_0_10px_rgba(255,255,255,.12)] transition-transform hover:scale-105 cursor-pointer"
                aria-label="Play the video guide"
              >
                <Play className="ml-1 h-9 w-9" />
              </button>
              <p className="font-display text-lg font-bold">Watch the guide</p>
              <p className="max-w-xs text-sm text-slate-300">STATY will show you each step, from the menu to your finished report.</p>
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
              onClick={() => {
                if (!started) setStarted(true);
                goTo(i);
              }}
              className="group relative h-6 flex-1 cursor-pointer"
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
          <button type="button" className={ctl} onClick={() => goTo(idx - 1)} disabled={idx === 0} aria-label="Previous step">
            <SkipBack className="h-5 w-5" />
          </button>
          {finished ? (
            <button type="button" className={`${ctl} gap-2 px-4 font-semibold`} onClick={restart}>
              <RotateCcw className="h-5 w-5" />
              <span>Watch again</span>
            </button>
          ) : (
            <button
              type="button"
              className={`${ctl} gap-2 px-4 font-semibold`}
              onClick={() => (started ? setPlaying((p) => !p) : start())}
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              <span>{playing ? 'Pause' : 'Play'}</span>
            </button>
          )}
          <button type="button" className={ctl} onClick={() => goTo(idx + 1)} disabled={idx === SCENES.length - 1} aria-label="Next step">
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
      </div>
    </section>
  );
};
