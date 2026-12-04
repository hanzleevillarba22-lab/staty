import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface WaveCanvasProps {
  className?: string;
  /** 0 to 1. Lower values draw fewer and fainter lines (used inside the app). */
  intensity?: number;
}

/**
 * Flowing blue, violet and orange wave lines. They drift on their own and
 * respond to scroll and pointer movement. Pauses when the tab is hidden.
 */
export const WaveCanvas: React.FC<WaveCanvasProps> = ({ className = '', intensity = 1 }) => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const cx = cv.getContext('2d');
    if (!cx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let t = 0;
    let sy = 0;
    let px = 0;
    let py = 0;
    let raf = 0;
    const N = intensity < 0.7 ? 6 : 9;

    const size = () => {
      W = cv.clientWidth || window.innerWidth;
      H = cv.clientHeight || window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = 'lighter';
      const base = H * 0.62 - sy * 0.18 + py * 14;
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1);
        const amp = H * (0.05 + 0.06 * k);
        const ph = t * 0.6 + i * 0.5;
        const y0 = base + (k - 0.5) * H * 0.2;
        const g = cx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, `rgba(59,130,246,${(0.1 + 0.35 * k) * intensity})`);
        g.addColorStop(0.5, `rgba(139,92,246,${(0.15 + 0.4 * (1 - k)) * intensity})`);
        g.addColorStop(1, `rgba(251,146,60,${(0.12 + 0.4 * k) * intensity})`);
        cx.strokeStyle = g;
        cx.lineWidth = 1 + k * 1.2;
        cx.beginPath();
        for (let x = 0; x <= W + 16; x += 16) {
          const u = x / W;
          const y =
            y0 +
            Math.sin(u * 5 + ph) * amp +
            Math.sin(u * 9 - ph * 1.3) * amp * 0.45 +
            (u - 0.5) * px * 30 * (k + 0.3);
          if (x === 0) cx.moveTo(x, y);
          else cx.lineTo(x, y);
        }
        cx.stroke();
      }
      cx.globalCompositeOperation = 'source-over';
    };

    const loop = () => {
      t += 0.012;
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && !reduce) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVis = () => (document.hidden ? stop() : start());
    const onScroll = () => {
      sy = window.scrollY;
      if (reduce) draw();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
    };

    size();
    window.addEventListener('resize', size);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer);
    document.addEventListener('visibilitychange', onVis);
    if (reduce) draw();
    else start();

    return () => {
      stop();
      window.removeEventListener('resize', size);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [reduce, intensity]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
};

export default WaveCanvas;
