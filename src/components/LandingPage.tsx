import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { ThemeMode } from '../types/index.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { StatyMascot } from './StatyMascot.tsx';
import { Reveal } from './Motion3D.tsx';

interface LandingPageProps {
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onLogin: () => void;
  onRegister: () => void;
}

const STEPS = [
  { n: '01', title: 'Add your data', text: 'Upload a CSV or Excel file, or type it in.' },
  { n: '02', title: 'Pick a test', text: 'We recommend the right one for your question.' },
  { n: '03', title: 'Read the result', text: 'Clear numbers, charts, and plain words.' },
  { n: '04', title: 'Save your report', text: 'Download it, tidy and APA 7 ready.' },
];

const CSS = `
.lp{--ink:#f1f4ff;--mute:#9aa6c9;--line:rgba(160,175,230,.16);background:#05060f;color:var(--ink);position:relative;isolation:isolate;overflow-x:clip;min-height:100vh}
.lp-veil{position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(120% 70% at 50% 108%,rgba(251,146,60,.28),transparent 55%),radial-gradient(90% 60% at 50% 0%,rgba(59,130,246,.18),transparent 60%)}
.lp-canvas{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.lp-gr{background:linear-gradient(95deg,#7db4ff 0%,#a78bfa 50%,#fdba74 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.lp-pill{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 22px;border-radius:999px;font-weight:600;font-size:.92rem;border:1px solid var(--line);transition:transform .2s,background .2s;cursor:pointer;white-space:nowrap}
.lp-pill:hover{transform:translateY(-2px)}
.lp-w{background:#fff;color:#0a0f24;border:0}
.lp-g{background:rgba(255,255,255,.06);backdrop-filter:blur(8px);color:var(--ink)}
.lp-hd{position:fixed;top:0;left:0;right:0;z-index:30;padding-top:env(safe-area-inset-top,0px);border-bottom:1px solid transparent;transition:background .3s,border-color .3s}
.lp-hd.s{background:rgba(5,6,15,.72);backdrop-filter:blur(14px);border-color:var(--line)}
.lp-tag{display:inline-flex;gap:8px;align-items:center;padding:6px 14px;border:1px solid var(--line);border-radius:999px;font-size:.78rem;color:var(--mute);background:rgba(255,255,255,.04)}
.lp-tag i{width:6px;height:6px;border-radius:50%;background:#fb923c;box-shadow:0 0 10px #fb923c}
.lp-h1{font-size:clamp(2.6rem,9vw,6rem);line-height:1.02;font-weight:800;letter-spacing:-.035em;margin:22px 0 0}
.lp-h2{font-size:clamp(2rem,6vw,3.8rem);line-height:1.08;font-weight:800;letter-spacing:-.03em;margin:0}
.lp-hint{position:absolute;bottom:26px;left:50%;transform:translateX(-50%);font-size:.75rem;color:var(--mute);display:flex;flex-direction:column;align-items:center;gap:8px}
.lp-hint b{width:1px;height:34px;background:linear-gradient(var(--mute),transparent);animation:lp-dr 2s ease-in-out infinite}
@keyframes lp-dr{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}
.lp-cols{display:grid;grid-template-columns:repeat(4,1fr);margin-top:60px;border:1px solid var(--line);border-radius:28px;background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.015));backdrop-filter:blur(10px);overflow:hidden}
.lp-col{padding:30px 24px 34px;border-left:1px solid var(--line);transition:background .3s,transform .15s ease-out}
.lp-col:first-child{border-left:0}
.lp-col:hover{background:rgba(139,92,246,.08)}
.lp-orb{perspective:900px;height:min(86vw,430px);display:grid;place-items:center}
.lp-sph{position:relative;width:78%;aspect-ratio:1;transform-style:preserve-3d;transition:transform .15s ease-out}
.lp-mer{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(167,139,250,.5);animation:lp-rot 18s linear infinite}
.lp-mer:nth-child(2){animation-duration:24s;border-color:rgba(125,180,255,.5)}
.lp-mer:nth-child(3){animation-duration:30s;border-color:rgba(253,186,116,.45)}
.lp-mer:nth-child(4){animation-duration:21s;transform:rotateX(90deg);border-color:rgba(125,180,255,.35)}
@keyframes lp-rot{from{transform:rotateY(0)}to{transform:rotateY(360deg)}}
.lp-core{position:absolute;inset:14%;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(139,92,246,.55),rgba(59,130,246,.18) 55%,transparent 72%);box-shadow:0 0 90px rgba(139,92,246,.45),inset 0 0 50px rgba(59,130,246,.3)}
.lp-mascot{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) translateZ(60px);filter:drop-shadow(0 18px 30px rgba(0,0,0,.6))}
.lp-chip{position:absolute;padding:10px 14px;border-radius:14px;border:1px solid var(--line);background:rgba(10,14,34,.7);backdrop-filter:blur(10px);font-size:.78rem;transform:translateZ(110px);white-space:nowrap}
.lp-chip b{display:block;font-family:var(--font-display);font-size:1.05rem}
@media(max-width:860px){.lp-nl{display:none!important}.lp-cols{grid-template-columns:1fr 1fr}.lp-col:nth-child(3){border-left:0}.lp-col:nth-child(n+3){border-top:1px solid var(--line)}.lp-split{grid-template-columns:1fr!important;text-align:center}.lp-split p{margin-left:auto!important;margin-right:auto!important}}
@media(max-width:480px){.lp-cols{grid-template-columns:1fr}.lp-col{border-left:0!important;border-top:1px solid var(--line)}.lp-col:first-child{border-top:0}.lp-hide{display:none!important}}
.lp-burger{display:none}
@media(max-width:860px){.lp-burger{display:inline-flex}}
@media(min-width:861px){.lp-menu{display:none}}
@media(prefers-reduced-motion:reduce){.lp-mer,.lp-hint b{animation:none}}
`;

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onRegister }) => {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const sphRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Flowing wave lines in the background; they drift with scroll and pointer.
  useEffect(() => {
    const cv = canvasRef.current;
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

    const size = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = 'lighter';
      const N = 9;
      const base = H * 0.62 - sy * 0.18 + py * 14;
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1);
        const amp = H * (0.05 + 0.06 * k);
        const ph = t * 0.6 + i * 0.5;
        const y0 = base + (k - 0.5) * H * 0.2;
        const g = cx.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, `rgba(59,130,246,${0.1 + 0.35 * k})`);
        g.addColorStop(0.5, `rgba(139,92,246,${0.15 + 0.4 * (1 - k)})`);
        g.addColorStop(1, `rgba(251,146,60,${0.12 + 0.4 * k})`);
        cx.strokeStyle = g;
        cx.lineWidth = 1 + k * 1.2;
        cx.beginPath();
        for (let x = 0; x <= W; x += 14) {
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

    const onScroll = () => {
      sy = window.scrollY;
      setScrolled(sy > 30);
      if (reduce) draw();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      px = e.clientX / W - 0.5;
      py = e.clientY / H - 0.5;
    };

    size();
    window.addEventListener('resize', size);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer);
    if (reduce) draw();
    else loop();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
    };
  }, [reduce]);

  const onOrbMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === 'touch' || !orbRef.current || !sphRef.current) return;
    const r = orbRef.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    sphRef.current.style.transform = `rotateY(${x * 40}deg) rotateX(${-y * 30}deg)`;
  };
  const onOrbLeave = () => {
    if (sphRef.current) sphRef.current.style.transform = '';
  };

  const onColMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === 'touch') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  };
  const onColLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = '';
  };

  return (
    // "dark" forces the brand logo and text to their light-on-dark versions here.
    <div className="lp dark">
      <style>{CSS}</style>
      <canvas ref={canvasRef} className="lp-canvas" aria-hidden="true" />
      <div className="lp-veil" aria-hidden="true" />

      <header className={`lp-hd ${scrolled ? 's' : ''}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3.5">
          <BrandLogo size="sm" />
          <nav className="lp-nl flex gap-7 text-sm text-[#9aa6c9]" aria-label="Page sections">
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#staty" className="hover:text-white">Meet STATY</a>
            <a href="#start" className="hover:text-white">Get started</a>
          </nav>
          <div className="flex gap-2">
            <button type="button" onClick={onLogin} className="lp-pill lp-g lp-hide">Log in</button>
            <button type="button" onClick={onRegister} className="lp-pill lp-w">Get started</button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="lp-pill lp-g lp-burger"
              style={{ width: 44, padding: 0 }}
            >
              <span aria-hidden="true" className="flex flex-col gap-[5px]">
                <i className="block h-[2px] w-5 rounded bg-white" />
                <i className="block h-[2px] w-5 rounded bg-white" />
                <i className="block h-[2px] w-5 rounded bg-white" />
              </span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="lp-menu mx-4 mb-3 rounded-2xl border border-[rgba(160,175,230,.16)] bg-[rgba(10,14,34,.92)] p-2 backdrop-blur-xl" aria-label="Menu">
            {[
              ['#how', 'How it works'],
              ['#staty', 'Meet STATY'],
              ['#start', 'Get started'],
            ].map(([href, label]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)} className="block rounded-xl px-4 py-3 text-base font-medium text-white hover:bg-white/10">
                {label}
              </a>
            ))}
            <button type="button" onClick={onLogin} className="mt-1 block w-full rounded-xl px-4 py-3 text-left text-base font-medium text-white hover:bg-white/10 cursor-pointer">
              Log in
            </button>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative flex min-h-[100svh] flex-col items-center justify-center px-5 pt-28 pb-24 text-center">
          <span className="lp-tag"><i />Analyze. Interpret. Innovate.</span>
          <h1 className="lp-h1 font-display">
            Turn your data into<br />
            <span className="lp-gr">meaningful insights.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base sm:text-lg text-[#9aa6c9]">
            Upload your research data and get verified results with a clear explanation. STATY, your robotic fox, guides every step.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={onRegister} className="lp-pill lp-w">Create free account</button>
            <a href="#how" className="lp-pill lp-g">See how it works</a>
          </div>
          <div className="lp-hint" aria-hidden="true"><span>Scroll</span><b /></div>
        </section>

        {/* Steps */}
        <section id="how" className="mx-auto max-w-6xl px-5 py-24 scroll-mt-16">
          <Reveal>
            <h2 className="lp-h2 font-display mx-auto max-w-3xl text-center">From raw numbers to a finished report.</h2>
            <p className="mx-auto mt-4 max-w-md text-center text-[#9aa6c9]">Four calm steps. No code, no jargon.</p>
          </Reveal>
          <Reveal>
            <div className="lp-cols">
              {STEPS.map((s) => (
                <div key={s.n} className="lp-col" onPointerMove={onColMove} onPointerLeave={onColLeave}>
                  <small className="text-xs font-semibold text-[#fb923c]">{s.n}</small>
                  <h3 className="font-display mt-9 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm text-[#9aa6c9]">{s.text}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* STATY */}
        <section id="staty" className="lp-split mx-auto grid max-w-6xl items-center gap-8 px-5 pt-10 pb-28 scroll-mt-16 md:grid-cols-2">
          <Reveal>
            <h2 className="lp-h2 font-display">
              Meet <span className="lp-gr">STATY,</span><br />your research companion.
            </h2>
            <p className="my-5 max-w-md text-[#9aa6c9]">
              Stuck on a result or a strange number? Ask in plain words and get a short, clear answer.
            </p>
            <button type="button" onClick={onRegister} className="lp-pill lp-w">Start with STATY</button>
          </Reveal>
          <Reveal>
            <div ref={orbRef} className="lp-orb" onPointerMove={onOrbMove} onPointerLeave={onOrbLeave}>
              <div ref={sphRef} className="lp-sph">
                <div className="lp-core" />
                <div className="lp-mer" /><div className="lp-mer" /><div className="lp-mer" /><div className="lp-mer" />
                <div className="lp-mascot">
                  <StatyMascot expression="greeting" size="lg" />
                </div>
                <div className="lp-chip" style={{ right: '-6%', top: '10%' }}>p-value<b>0.012</b></div>
                <div className="lp-chip" style={{ left: '-8%', bottom: '14%' }}>Data check<b>248 rows ✓</b></div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Final call to action */}
        <section id="start" className="px-5 pt-20 pb-20 text-center scroll-mt-16">
          <Reveal>
            <h2 className="lp-h2 font-display mx-auto max-w-3xl" style={{ fontSize: 'clamp(2.2rem,7vw,4.6rem)' }}>
              Ready to find <span className="lp-gr">your answer?</span>
            </h2>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={onRegister} className="lp-pill lp-w">Create free account</button>
              <button type="button" onClick={onLogin} className="lp-pill lp-g">Log in</button>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-[rgba(160,175,230,.16)] px-5 py-8 text-center text-sm text-[#9aa6c9]">
        Analyze. Interpret. Innovate.
      </footer>
    </div>
  );
};
