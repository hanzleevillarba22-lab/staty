import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { isAudioMuted, playEnterChime, playSpotlightOn, playStatyRevealChord, unlockAudio } from '../lib/soundEffects.ts';
import type { StatyExpression, StatyGesture } from '../types/index.ts';
import { StatyMascot } from './StatyMascot.tsx';
import { WaveCanvas } from './WaveCanvas.tsx';

interface SplashScreenProps {
  onComplete: () => void;
}

const LETTERS = ['S', 'T', 'A', 'T', 'L', 'Y', 'T', 'I', 'C', 'S'];
const TOTAL_MS = 3800;

/** Cinematic opening intro (plays once on open, then flows into the landing page or app). */
export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const reduce = useReducedMotion();
  const [leaving, setLeaving] = useState(false);
  const [expression, setExpression] = useState<StatyExpression>('idle');
  const [gesture, setGesture] = useState<StatyGesture>('none');
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    timers.current.forEach((id) => window.clearTimeout(id));
    setLeaving(true);
    try {
      if (!isAudioMuted()) playEnterChime();
    } catch {
      /* sound is optional */
    }
    timers.current = [window.setTimeout(onComplete, reduce ? 150 : 650)];
  };

  useEffect(() => {
    const at = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    unlockAudio()
      .then((ok) => {
        if (ok && !isAudioMuted()) playSpotlightOn();
      })
      .catch(() => undefined);

    if (reduce) {
      setExpression('greeting');
      at(finish, 1200);
    } else {
      at(() => {
        setExpression('excited');
        try {
          if (!isAudioMuted()) playStatyRevealChord();
        } catch {
          /* sound is optional */
        }
      }, 1100);
      at(() => {
        setExpression('greeting');
        setGesture('wave-wink');
      }, 2000);
      at(finish, TOTAL_MS);
    }
    return () => timers.current.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <motion.div
      role="status"
      aria-label="Loading STATLYTICS"
      initial={{ opacity: 1 }}
      animate={leaving ? { opacity: 0, scale: 1.08 } : { opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease }}
      className="fixed inset-0 z-[100] flex select-none flex-col items-center justify-center overflow-hidden bg-[#05060f] text-white"
    >
      <WaveCanvas />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 70% at 50% 108%,rgba(251,146,60,.28),transparent 55%),radial-gradient(90% 60% at 50% 0%,rgba(59,130,246,.2),transparent 60%)',
        }}
      />

      {/* 3D stage */}
      <div className="relative flex h-[300px] w-[300px] items-center justify-center sm:h-[360px] sm:w-[360px]" style={{ perspective: 900 }}>
        <motion.div
          aria-hidden="true"
          initial={reduce ? false : { opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease }}
          className="absolute inset-[14%] rounded-full"
          style={{
            background: 'radial-gradient(circle at 35% 30%,rgba(139,92,246,.55),rgba(59,130,246,.18) 55%,transparent 72%)',
            boxShadow: '0 0 90px rgba(139,92,246,.45), inset 0 0 50px rgba(59,130,246,.3)',
          }}
        />
        {[
          { c: 'rgba(167,139,250,.55)', d: 9, rx: 70 },
          { c: 'rgba(125,180,255,.55)', d: 13, rx: 62 },
          { c: 'rgba(253,186,116,.5)', d: 17, rx: 76 },
        ].map((r, i) => (
          <motion.div
            key={i}
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0, rotateX: r.rx, rotateZ: 0, scale: 0.5 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, rotateX: r.rx, rotateZ: i % 2 ? -360 : 360, scale: 1 }}
            transition={{ opacity: { duration: 0.8, delay: 0.2 + i * 0.15 }, scale: { duration: 1.1, delay: 0.2 + i * 0.15, ease }, rotateZ: { duration: r.d, repeat: Infinity, ease: 'linear' } }}
            className="absolute inset-0 rounded-full border"
            style={{ borderColor: r.c, inset: `${i * 6}%` }}
          />
        ))}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.35, y: 50, z: -400 }}
          animate={{ opacity: 1, scale: 1, y: 0, z: 0 }}
          transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.7 }}
          className="relative"
          style={{ filter: 'drop-shadow(0 20px 36px rgba(0,0,0,.6))' }}
        >
          <StatyMascot variant="full" expression={expression} gesture={gesture} size="lg" interactive={false} />
        </motion.div>
      </div>

      {/* Title */}
      <h1 className="font-display mt-6 flex text-[2rem] font-extrabold tracking-tight sm:text-5xl" aria-label="STATLYTICS">
        {LETTERS.map((l, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0, y: 24, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.6, delay: 1.3 + i * 0.05, ease }}
          >
            {l}
          </motion.span>
        ))}
      </h1>
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 2.0, ease }}
        className="mt-3 text-xs font-medium tracking-[0.22em] text-[#9aa6c9] sm:text-sm"
      >
        ANALYZE. INTERPRET. INNOVATE.
      </motion.p>

      {/* Progress line */}
      <div className="absolute bottom-0 left-0 right-0 pb-[env(safe-area-inset-bottom,0px)]">
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: TOTAL_MS / 1000, ease: 'linear' }}
          className="h-[3px] origin-left bg-gradient-to-r from-[#3B82F6] via-[#8b5cf6] to-[#fb923c]"
        />
      </div>
    </motion.div>
  );
};
