import { useEffect, useMemo, useRef, useState } from "react";
import { presetSolar, presetCustom, stepBodies, totalEnergy, totalAngularMomentum, type BodyState, type Integrator } from "@/lib/viz/orbits";

export default function OrbitSimulator() {
  const [preset, setPreset] = useState<"solar" | "custom">("solar");
  const [ecc, setEcc] = useState(0.2);
  const [method, setMethod] = useState<Integrator>("rk4");
  const [speed, setSpeed] = useState(1);
  const [showTrail, setShowTrail] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [bodies, setBodies] = useState<BodyState[]>(() => presetSolar(0.2));
  const [energy, setEnergy] = useState(0);
  const [angMom, setAngMom] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trailsRef = useRef<Map<string, { x: number; y: number }[]>>(new Map());
  const bodiesRef = useRef(bodies);
  bodiesRef.current = bodies;

  useMemo(() => { setBodies(preset === "solar" ? presetSolar(ecc) : presetCustom(ecc)); trailsRef.current.clear(); }, [preset, ecc]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (playing) {
        const dt = 0.02 * speed;
        for (let s = 0; s < 3; s++) bodiesRef.current = stepBodies(bodiesRef.current, dt, method);
        setBodies([...bodiesRef.current]);
        setEnergy(totalEnergy(bodiesRef.current));
        setAngMom(totalAngularMomentum(bodiesRef.current));
        if (showTrail) {
          for (const b of bodiesRef.current) {
            const tr = trailsRef.current.get(b.name) ?? [];
            tr.push({ ...b.pos });
            if (tr.length > 400) tr.shift();
            trailsRef.current.set(b.name, tr);
          }
        } else trailsRef.current.clear();
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    const draw = () => {
      const cv = canvasRef.current;
      if (!cv) return;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const W = (cv.width = cv.clientWidth * 2);
      const H = (cv.height = 520);
      ctx.fillStyle = "#0b1020";
      ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, scale = 4.2;
      // mřížka
      ctx.strokeStyle = "rgba(148,163,184,0.12)";
      ctx.lineWidth = 1;
      for (let gx = cx % 60; gx < W; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = cy % 60; gy < H; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
      // dráhy
      for (const b of bodiesRef.current) {
        const tr = trailsRef.current.get(b.name);
        if (tr && tr.length > 1) {
          ctx.strokeStyle = b.color + "aa";
          ctx.lineWidth = 2;
          ctx.beginPath();
          tr.forEach((p, i) => {
            const X = cx + p.x * scale, Y = cy + p.y * scale;
            if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
          });
          ctx.stroke();
        }
      }
      // tělesa
      for (const b of bodiesRef.current) {
        const X = cx + b.pos.x * scale, Y = cy + b.pos.y * scale;
        const r = b.name === "Slunce" || b.name === "Hvězda" ? 16 : 8;
        const grad = ctx.createRadialGradient(X, Y, 1, X, Y, r * 2);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(X, Y, r * 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "20px sans-serif";
        ctx.fillText(b.name, X + r + 6, Y + 6);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, method, showTrail]);

  return (
    <div className="nm-card p-5">
      <h3 className="font-bold mb-1">Orbitální simulátor (N-těles, canvas 2D)</h3>
      <p className="text-sm text-[var(--nm-muted)] mb-4">Integrátory Euler / RK4 · živá energie a moment hybnosti.</p>
      <div className="flex flex-wrap gap-3 items-center mb-3 text-sm">
        <button className="nm-btn px-3 py-1.5" onClick={() => setPlaying((p) => !p)}>{playing ? "Pozastavit" : "Spustit"}</button>
        <label className="flex items-center gap-2">Preset
          <select value={preset} onChange={(e) => setPreset(e.target.value as "solar" | "custom")} className="nm-btn px-2 py-1.5">
            <option value="solar">Slunce / Země / Mars</option>
            <option value="custom">Vlastní systém</option>
          </select>
        </label>
        <label className="flex items-center gap-2">Integrátor
          <select value={method} onChange={(e) => setMethod(e.target.value as Integrator)} className="nm-btn px-2 py-1.5">
            <option value="rk4">RK4</option>
            <option value="euler">Euler</option>
          </select>
        </label>
        <label className="flex items-center gap-2">Rychlost: {speed.toFixed(1)}×
          <input type="range" min={0.2} max={4} step={0.2} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
        </label>
        <label className="flex items-center gap-2">Excentricita: {ecc.toFixed(2)}
          <input type="range" min={0} max={0.8} step={0.05} value={ecc} onChange={(e) => setEcc(Number(e.target.value))} />
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={showTrail} onChange={(e) => setShowTrail(e.target.checked)} /> Dráhy</label>
      </div>
      <canvas ref={canvasRef} className="w-full rounded-xl" style={{ height: 260 }} />
      <div className="grid sm:grid-cols-2 gap-3 mt-3 text-sm">
        <div className="nm-inset rounded-xl p-3">Celková energie <b className="mono">E = {energy.toFixed(2)}</b></div>
        <div className="nm-inset rounded-xl p-3">Moment hybnosti <b className="mono">L = {angMom.toFixed(2)}</b></div>
      </div>
    </div>
  );
}
