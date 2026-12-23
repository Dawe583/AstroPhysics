import { useEffect, useRef } from "react";

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function highContrast(): boolean {
  return document.documentElement.dataset.highContrast === "true";
}

/** Quiet starfield and gravitational grid. Static when motion is reduced or contrast is high. */
export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let raf = 0;
    const stars = Array.from({ length: 70 }, (_, i) => ({
      x: ((i * 97) % 1000) / 1000,
      y: ((i * 53) % 1000) / 1000,
      r: 0.4 + ((i * 13) % 10) / 12,
      a: 0.18 + ((i * 7) % 10) / 28,
    }));

    const draw = (time: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      if (highContrast()) return;

      const ink = getComputedStyle(document.documentElement).getPropertyValue("--nm-text").trim() || "#122335";
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.045;
      ctx.lineWidth = 1;
      const gap = 48;
      for (let x = 0; x < width; x += gap) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gap) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const drift = prefersReducedMotion() ? 0 : (time / 18000) % 1;
      for (const star of stars) {
        ctx.globalAlpha = star.a;
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(((star.x + drift * 0.02) % 1) * width, star.y * height, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      draw(time);
      if (!prefersReducedMotion() && !highContrast()) raf = requestAnimationFrame(loop);
    };

    const onResize = () => draw(frame);
    draw(0);
    if (!prefersReducedMotion() && !highContrast()) raf = requestAnimationFrame(loop);
    window.addEventListener("resize", onResize);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => {
      cancelAnimationFrame(raf);
      draw(0);
      if (!prefersReducedMotion() && !highContrast()) raf = requestAnimationFrame(loop);
    };
    motion.addEventListener("change", onMotion);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="atlas-ambient" aria-hidden="true" />;
}
