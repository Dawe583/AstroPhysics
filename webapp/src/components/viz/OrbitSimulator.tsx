import { EtchedRange } from "@/components/ui/EtchedRange";
import { memo, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { presetSolar, presetCustom, stepBodies, totalEnergy, totalAngularMomentum, type BodyState, type Integrator } from "@/lib/viz/orbits";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";

const MAX_TRAIL = 300;

function OrbitSimulatorInner() {
  const { t } = useI18n();
  const [preset, setPreset] = useState<"solar" | "custom">("solar");
  const [ecc, setEcc] = useState(0.2);
  const [method, setMethod] = useState<Integrator>("rk4");
  const [speed, setSpeed] = useState(1);
  const [showTrail, setShowTrail] = useState(true);
  const prefersReduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const [playing, setPlaying] = useState(!prefersReduced);
  const [bodies, setBodies] = useState<BodyState[]>(() => presetSolar(0.2));
  const [energy, setEnergy] = useState(() => totalEnergy(bodies));
  const [angMom, setAngMom] = useState(() => totalAngularMomentum(bodies));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trailsRef = useRef<Map<string, { x: number; y: number }[]>>(new Map());
  const bodiesRef = useRef(bodies);
  const showTrailRef = useRef(showTrail);
  const redrawRef = useRef<(() => void) | null>(null);
  useEffect(() => { showTrailRef.current = showTrail; }, [showTrail]);

  const redrawPaused = useEffectEvent(() => {
    // Reduced motion stops the paint loop while paused; a reset needs one still frame.
    if (prefersReduced && !playing) redrawRef.current?.();
  });

  // Preset / excentricita: bez side-effectu v renderu, pres useEffect.
  useEffect(() => {
    const next = preset === "solar" ? presetSolar(ecc) : presetCustom(ecc);
    bodiesRef.current = next;
    trailsRef.current.clear();
    setBodies([...next]);
    setEnergy(totalEnergy(next));
    setAngMom(totalAngularMomentum(next));
    redrawPaused();
  }, [preset, ecc]);

  const stats = useMemo(
    () => ({ energy, angMom }),
    [energy, angMom],
  );

  useEffect(() => {
    let raf = 0;
    let frame = 0;
    let running = true;
    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (playing && !running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    const loop = () => {
      if (!running) return;
      if (playing) {
        frame += 1;
        const dt = 0.02 * speed;
        for (let s = 0; s < 3; s++) bodiesRef.current = stepBodies(bodiesRef.current, dt, method);
        if (showTrailRef.current) {
          for (const b of bodiesRef.current) {
            const tr = trailsRef.current.get(b.name) ?? [];
            tr.push({ ...b.pos });
            if (tr.length > MAX_TRAIL) tr.splice(0, tr.length - MAX_TRAIL);
            trailsRef.current.set(b.name, tr);
          }
        } else if (trailsRef.current.size > 0) trailsRef.current.clear();
        // Throttle React stavu: energie/moment max ~4 Hz, tela ~30 fps.
        if (frame % 2 === 0) setBodies([...bodiesRef.current]);
        if (frame % 15 === 0) {
          setEnergy(totalEnergy(bodiesRef.current));
          setAngMom(totalAngularMomentum(bodiesRef.current));
        }
      }
      draw();
      if (prefersReduced && !playing) return;
      raf = requestAnimationFrame(loop);
    };
    const draw = () => {
      const cv = canvasRef.current;
      if (!cv) return;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const cssW = cv.clientWidth || 600;
      const W = (cv.width = Math.min(1600, cssW * 2));
      const H = (cv.height = 520);
      ctx.fillStyle = "#0b1020";
      ctx.fillRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, scale = 4.2;
      // mrizka
      ctx.strokeStyle = "rgba(148,163,184,0.12)";
      ctx.lineWidth = 1;
      for (let gx = cx % 60; gx < W; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = cy % 60; gy < H; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
      // drahy
      for (const b of bodiesRef.current) {
        const tr = trailsRef.current.get(b.name);
        if (tr && tr.length > 1) {
          ctx.strokeStyle = b.color + "aa";
          ctx.lineWidth = 2;
          ctx.beginPath();
          tr.forEach((pt, i) => {
            const X = cx + pt.x * scale, Y = cy + pt.y * scale;
            if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
          });
          ctx.stroke();
        }
      }
      // telesa
      for (const b of bodiesRef.current) {
        const X = cx + b.pos.x * scale, Y = cy + b.pos.y * scale;
        const r = b.name === "Slunce" || b.name === "Hv\u011bzda" ? 16 : 8;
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
    redrawRef.current = draw;
    raf = requestAnimationFrame(loop);
    return () => {
      redrawRef.current = null;
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [playing, speed, method, prefersReduced]);

  return (
    <div className="nbody-console">
      <h3 className="display mb-2 text-2xl font-medium">{t("Orbitální simulátor (N-těles, canvas 2D)")}</h3>
      <p className="text-sm text-[var(--nm-muted)] mb-4">{t("Integrátory Euler / RK4 · živá energie a moment hybnosti.")}</p>
      <div className="nbody-controls">
        <button className="nm-btn px-3 py-1.5" onClick={() => setPlaying((p) => !p)}>{playing ? t("Pozastavit") : t("Spustit")}</button>
        <label>{t("Preset")}
          <select value={preset} onChange={(e) => setPreset(e.target.value as "solar" | "custom")} className="nm-btn px-2 py-1.5">
            <option value="solar">{t("Slunce / Země / Mars")}</option>
            <option value="custom">{t("Vlastní systém")}</option>
          </select>
        </label>
        <label>{t("Integrátor")}
          <select value={method} onChange={(e) => setMethod(e.target.value as Integrator)} className="nm-btn px-2 py-1.5">
            <option value="rk4">RK4</option>
            <option value="euler">Euler</option>
          </select>
        </label>
        <label>{t("Rychlost: {speed}×", { speed: speed.toFixed(1) })}
          <EtchedRange min={0.2} max={4} step={0.2} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
        </label>
        <label>{t("Excentricita: {ecc}", { ecc: ecc.toFixed(2) })}
          <EtchedRange min={0} max={0.8} step={0.05} value={ecc} onChange={(e) => setEcc(Number(e.target.value))} />
        </label>
        <label><input type="checkbox" checked={showTrail} onChange={(e) => setShowTrail(e.target.checked)} /> {t("Dráhy")}</label>
      </div>
      <canvas ref={canvasRef} className="w-full rounded-xl" style={{ height: 260 }}
        role="img"
        aria-label={t("Orbitální simulátor: {bodies}, integrátor {method}, excentricita {ecc}", { bodies: preset === "solar" ? t("Slunce, Země a Mars") : t("Hvězda, Planeta b a Planeta c"), method, ecc: ecc.toFixed(2) })}>
        {t("Interaktivní simulátor drah těles. Aktuální energie a moment hybnosti jsou v textu pod grafem.")}
      </canvas>
      <div className="grid sm:grid-cols-2 gap-3 mt-3 text-sm">
        <div className="nm-inset rounded-xl p-3">{t("Celková energie")} <b className="mono">E = {stats.energy.toFixed(2)}</b></div>
        <div className="nm-inset rounded-xl p-3">{t("Moment hybnosti")} <MathFormula tex="L=\sum_i m_i(r_i\times v_i)" label={t("Moment hybnosti L")} /> <b className="mono">{stats.angMom.toFixed(2)}</b></div>
      </div>
    </div>
  );
}

const OrbitSimulator = memo(OrbitSimulatorInner);
export default OrbitSimulator;
