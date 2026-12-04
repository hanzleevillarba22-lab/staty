import { useEffect, useRef } from "react";

/**
 * Fixed, non-interactive background with a gentle parallax drift on scroll.
 * Place <ParallaxBackground /> once near the top of App.tsx.
 * Works as both a named and a default import.
 */
export function ParallaxBackground() {
  const farRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (farRef.current) farRef.current.style.transform = `translate3d(0, ${y * 0.08}px, 0)`;
      if (nearRef.current) nearRef.current.style.transform = `translate3d(0, ${y * 0.18}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        overflow: "hidden",
        pointerEvents: "none",
        background: "linear-gradient(160deg, #0b1220 0%, #101a2e 55%, #0d1526 100%)",
      }}
    >
      <div
        ref={farRef}
        style={{
          position: "absolute",
          top: "-10%",
          left: "-10%",
          width: "60vmax",
          height: "60vmax",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(56,189,248,0.18), transparent 65%)",
          willChange: "transform",
        }}
      />
      <div
        ref={nearRef}
        style={{
          position: "absolute",
          bottom: "-20%",
          right: "-10%",
          width: "50vmax",
          height: "50vmax",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(129,140,248,0.16), transparent 65%)",
          willChange: "transform",
        }}
      />
    </div>
  );
}

export default ParallaxBackground;
