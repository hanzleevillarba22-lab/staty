import React from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import type { ThemeMode } from '../types/index.ts';
import { WaveCanvas } from './WaveCanvas.tsx';

interface ParallaxBackgroundProps {
  theme?: ThemeMode;
}

/**
 * Fixed, non-interactive background. Soft glows and a floor grid drift at
 * different speeds while you scroll. Works in light and dark mode.
 */
export const ParallaxBackground: React.FC<ParallaxBackgroundProps> = ({ theme = 'light' }) => {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const farY = useTransform(scrollY, [0, 1200], [0, reduce ? 0 : 90]);
  const nearY = useTransform(scrollY, [0, 1200], [0, reduce ? 0 : 220]);
  const gridY = useTransform(scrollY, [0, 1200], [0, reduce ? 0 : 50]);
  const dark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{
        zIndex: -1,
        background: dark
          ? 'linear-gradient(160deg,#0B1324 0%,#0F1B35 55%,#0B1324 100%)'
          : 'linear-gradient(160deg,#F8FAFC 0%,#EEF4FF 55%,#F8FAFC 100%)',
      }}
    >
      <motion.div
        style={{
          y: farY,
          background: dark
            ? 'radial-gradient(circle, rgba(59,130,246,0.22), transparent 65%)'
            : 'radial-gradient(circle, rgba(37,99,235,0.14), transparent 65%)',
        }}
        className="absolute -top-[18%] -left-[12%] h-[58vmax] w-[58vmax] rounded-full"
      />
      <motion.div
        style={{
          y: nearY,
          background: dark
            ? 'radial-gradient(circle, rgba(129,140,248,0.2), transparent 65%)'
            : 'radial-gradient(circle, rgba(56,189,248,0.16), transparent 65%)',
        }}
        className="absolute -bottom-[25%] -right-[12%] h-[52vmax] w-[52vmax] rounded-full"
      />
      {dark && (
        <>
          <WaveCanvas intensity={0.55} />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(120% 70% at 50% 112%,rgba(251,146,60,0.14),transparent 55%),radial-gradient(90% 60% at 50% 0%,rgba(59,130,246,0.16),transparent 60%)',
            }}
          />
        </>
      )}
      <motion.div
        style={{
          y: gridY,
          backgroundImage: dark
            ? 'linear-gradient(rgba(148,170,215,0.10) 1px,transparent 1px),linear-gradient(90deg,rgba(148,170,215,0.10) 1px,transparent 1px)'
            : 'linear-gradient(rgba(23,59,117,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(23,59,117,0.06) 1px,transparent 1px)',
          backgroundSize: '56px 56px',
          rotateX: 58,
          transformPerspective: 700,
          transformOrigin: 'top',
          maskImage: 'linear-gradient(#000,transparent 75%)',
          WebkitMaskImage: 'linear-gradient(#000,transparent 75%)',
        }}
        className="absolute inset-x-0 -top-[10%] h-[120%] opacity-60"
      />
    </div>
  );
};

export default ParallaxBackground;
