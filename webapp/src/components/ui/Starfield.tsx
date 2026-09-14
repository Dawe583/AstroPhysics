import { useEffect, useRef } from "react";

export function Starfield({ density = 90 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0, h = 0;
    const dark = () => document.documentElement.dataset.theme === "dark";
    type Star = { x: number; y: number; r: number; s: number; o: number; tw: number };
    let stars: Star[] = [];
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const n = Math.min(density, Math.floor((w * h) / 16000));
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.4 + Math.random() * 1.3, s: 0.05 + Math.random() * 0.25,
        o: 0.25 + Math.random() * 0.55, tw: Math.random() * Math.PI * 2,
      }));
    };
    resize();
    window.addEventListener("resize", resize);
    let t = 0;
    const tick = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      const isDark = dark();
      for (const st of stars) {
        st.y -= st.s;
        if (st.y < -4) { st.y = h + 4; st.x = Math.random() * w; }
        const tw = 0.6 + 0.4 * Math.sin(t * 2 + st.tw);
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(160, 220, 255, ${st.o * tw})`
          : `rgba(14, 165, 164, ${(st.o * 0.5 * tw).toFixed(3)})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [density]);

  return <canvas ref={ref} className="nm-star-canvas" aria-hidden="true" />;
}
