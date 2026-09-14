import { memo, useEffect, useRef } from "react";

type Star = { x: number; y: number; r: number; s: number; o: number; tw: number };

function drawFrame(
  ctx: CanvasRenderingContext2D,
  stars: Star[],
  w: number,
  h: number,
  t: number,
) {
  ctx.clearRect(0, 0, w, h);
  const isDark = document.documentElement.dataset.theme === "dark";
  for (const st of stars) {
    const tw = 0.6 + 0.4 * Math.sin(t * 2 + st.tw);
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fillStyle = isDark
      ? `rgba(160, 220, 255, ${(st.o * tw).toFixed(3)})`
      : `rgba(14, 165, 164, ${(st.o * 0.5 * tw).toFixed(3)})`;
    ctx.fill();
  }
}

function makeStars(w: number, h: number, density: number): Star[] {
  const n = Math.min(density, Math.floor((w * h) / 16000));
  return Array.from({ length: n }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.4 + Math.random() * 1.3,
    s: 0.05 + Math.random() * 0.25,
    o: 0.25 + Math.random() * 0.55,
    tw: Math.random() * Math.PI * 2,
  }));
}

function StarfieldInner({ density = 90 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      stars = makeStars(w, h, density);
    };
    resize();

    // Staticky snimek pri prefers-reduced-motion (zadna smycka).
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawFrame(ctx, stars, w, h, 0);
      const roStatic = new ResizeObserver(resize);
      if (canvas.parentElement) roStatic.observe(canvas.parentElement);
      window.addEventListener("resize", resize);
      return () => {
        roStatic.disconnect();
        window.removeEventListener("resize", resize);
      };
    }

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener("resize", resize);

    let raf = 0;
    let t = 0;
    let last = 0;
    let running = true;

    const onVis = () => {
      running = !document.hidden;
      if (running) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(raf);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const tick = (now: number) => {
      if (!running) return;
      // Throttle na ~60 fps: preskoc snimek kdyz prisel prilis brzy.
      if (now - last < 16) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(50, now - last);
      last = now;
      t += dt / 1000;
      for (const st of stars) {
        st.y -= st.s * (dt / 16.6);
        if (st.y < -4) {
          st.y = h + 4;
          st.x = Math.random() * w;
        }
      }
      drawFrame(ctx, stars, w, h, t);
      raf = requestAnimationFrame(tick);
    };
    last = performance.now();
    raf = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [density]);

  return <canvas ref={ref} className="nm-star-canvas" aria-hidden="true" />;
}

export const Starfield = memo(StarfieldInner);
