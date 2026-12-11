import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { MathFormula } from "@/components/ui/MathFormula";
import { NeuModal } from "@/components/ui/NeuModal";
import { compareOscillator, OSCILLATOR_PERIOD, type OscillatorSample } from "@/lib/study/odeOscillator";

const STEP_COUNTS = [16, 32, 64, 128] as const;
const PLAYBACK_MS = 5600;
const METHODS = [
  { key: "euler", name: "Euler", color: "var(--nm-tone-orange)" },
  { key: "rk4", name: "RK4", color: "var(--nm-accent)" },
] as const;
const control = "nm-btn min-h-11 px-3 text-sm font-semibold";

function decimalTex(value: number, digits: number) {
  return value.toFixed(digits).replace(".", "{,}");
}

function errorTex(error: number) {
  if (error === 0) return "0";
  const [mantissa, exponent] = error.toExponential(2).split("e");
  return `${mantissa.replace(".", "{,}")}\\times 10^{${Number(exponent)}}`;
}

const plotX = (n: number, steps: number) => 35 + 485 * n / steps;
// A fixed vertical range contains all four supported runs and makes step sizes comparable.
const plotY = (x: number) => 94 - 19 * x;
const exactPath = Array.from({ length: 129 }, (_, n) =>
  `${plotX(n, 128)},${plotY(Math.cos(n * OSCILLATOR_PERIOD / 128))}`,
).join(" ");

function PositionChart({ samples, index }: { samples: OscillatorSample[]; index: number }) {
  const cursor = plotX(index, samples.length - 1);
  const current = samples[index];
  const paths = useMemo(() => {
    const points = (read: (sample: OscillatorSample) => number) =>
      samples.map((sample, n) => `${plotX(n, samples.length - 1)},${plotY(read(sample))}`).join(" ");
    return {
      euler: points((sample) => sample.euler.x),
      rk4: points((sample) => sample.rk4.x),
    };
  }, [samples]);

  return (
    <figure className="nm-inset min-w-0 rounded-xl px-3 py-2">
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--nm-muted)]">
        <span>Poloha <MathFormula tex="x(t)" /></span>
        {METHODS.map(({ name, color }) => (
          <span key={name} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="w-4 border-t-2" style={{ borderColor: color }} />{name}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="w-4 border-t-2 border-dashed" />Přesné řešení
        </span>
      </figcaption>
      <svg viewBox="0 0 540 188" className="block h-auto w-full" role="img" aria-label="Průběh polohy harmonického oscilátoru">
        {[-4, -2, 0, 2, 4].map((mark) => (
          <g key={mark} fill="var(--nm-muted)">
            <line x1="35" x2="520" y1={plotY(mark)} y2={plotY(mark)} stroke="currentColor" opacity=".18" />
            <text x="23" y={plotY(mark) + 5} textAnchor="end" fontSize="15">{mark}</text>
          </g>
        ))}
        <line x1={plotX(1, 2)} x2={plotX(1, 2)} y1="18" y2="170"
          stroke="var(--nm-muted)" opacity=".28" strokeDasharray="4 5" />
        {METHODS.map(({ key, color }) => (
          <polyline key={key} points={paths[key]} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        ))}
        <polyline points={exactPath} fill="none" stroke="var(--nm-text)" strokeWidth="1.8" strokeDasharray="5 5" />
        <line x1={cursor} x2={cursor} y1="18" y2="170" stroke="var(--nm-muted)" strokeDasharray="3 5" />
        <line x1={cursor} x2={cursor} y1={plotY(current.exactX)} y2={plotY(current.euler.x)}
          stroke="var(--nm-tone-orange)" strokeWidth="3" />
        <circle cx={cursor} cy={plotY(current.exactX)} r="6" fill="none" stroke="var(--nm-text)" strokeWidth="2" />
        {METHODS.map(({ key, color }) => (
          <circle key={key} cx={cursor} cy={plotY(current[key].x)} r="3.5" fill={color} />
        ))}
      </svg>
      <div aria-hidden="true" className="flex justify-between pl-[6.5%] pr-[3.7%] text-xs text-[var(--nm-muted)]">
        <MathFormula tex="0" /><MathFormula tex="\pi" /><MathFormula tex="2\pi" />
      </div>
    </figure>
  );
}

function OdeComparison() {
  const reducedMotion = useReducedMotion();
  const [count, setCount] = useState<number>(STEP_COUNTS[0]);
  const [index, setIndex] = useState<number>(STEP_COUNTS[0]);
  const [playing, setPlaying] = useState(false);
  const sizeId = useId();
  const timelineId = useId();
  const { step, samples } = useMemo(() => compareOscillator(count), [count]);
  const final = samples[count];
  const current = samples[index];

  useEffect(() => {
    if (!playing || reducedMotion || index >= count) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === count) setPlaying(false);
    }, PLAYBACK_MS / count);
    return () => window.clearTimeout(timer);
  }, [playing, reducedMotion, index, count]);

  function moveTo(nextIndex: number) {
    setPlaying(false);
    setIndex(nextIndex);
  }

  function togglePlayback() {
    if (playing) {
      setPlaying(false);
    } else {
      if (index === count) setIndex(0);
      setPlaying(true);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-[var(--nm-muted)]">
        Obě metody řeší tentýž bezrozměrný oscilátor <MathFormula tex={String.raw`x'=v,\quad v'=-x`} />, který začíná v klidu při{" "}
        <MathFormula tex="x=1" />. Přesná poloha je <MathFormula tex={String.raw`x(t)=\cos t`} />.
        Zmenši krok a porovnej chybu po jedné periodě.
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={sizeId} className="text-sm font-semibold">Velikost kroku</label>
        <select id={sizeId} value={count} onChange={(event) => {
          const nextCount = Number(event.target.value);
          setCount(nextCount);
          moveTo(nextCount);
        }} className="nm-inset min-h-11 rounded-lg px-3 text-sm text-[var(--nm-text)]">
          {STEP_COUNTS.map((steps) => <option key={steps} value={steps}>{steps} kroků za periodu</option>)}
        </select>
        <MathFormula className="text-sm" tex={String.raw`h=\frac{2\pi}{${count}}\approx ${decimalTex(step, 4)}`} />
      </div>

      <PositionChart samples={samples} index={index} />

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <label htmlFor={timelineId} className="font-semibold">Krok průběhu</label>
          <span className="text-[var(--nm-muted)]">
            {index} z {count} · <MathFormula tex={`t=${decimalTex(current.t, 3)}`} />
          </span>
        </div>
        <input id={timelineId} type="range" min="0" max={count} step="1" value={index}
          aria-valuetext={`Krok ${index} z ${count}`} onChange={(event) => moveTo(Number(event.target.value))}
          className="block h-11 w-full accent-[var(--nm-accent)]" />
        <div className="flex flex-wrap items-center gap-2">
          {!reducedMotion && (
            <button type="button" onClick={togglePlayback} className={`${control} text-[var(--nm-accent)]`}>
              {playing ? "Pozastavit" : "Přehrát"}
            </button>
          )}
          <button type="button" onClick={() => moveTo(0)} className={control}>Na začátek</button>
          {reducedMotion && <p className="text-xs text-[var(--nm-muted)]">Posuvníkem procházej jednotlivé kroky.</p>}
        </div>
      </div>

      <table className="w-full table-fixed text-left text-sm">
        <caption className="mb-2 text-left font-semibold">Globální chyba</caption>
        <thead className="text-xs text-[var(--nm-muted)]">
          <tr>
            <th scope="col" className="w-[23%] pb-2 font-medium">Metoda</th>
            <th scope="col" className="pb-2 font-medium">Vybraný krok</th>
            <th scope="col" className="pb-2 font-medium">Po jedné periodě</th>
          </tr>
        </thead>
        <tbody>
          {METHODS.map(({ key, name, color }) => (
            <tr key={key} className="border-t border-[var(--nm-glass-border)]">
              <th scope="row" className="py-2 font-semibold" style={{ color }}>{name}</th>
              <td><MathFormula tex={errorTex(current[key].error)} /></td>
              <td><MathFormula tex={errorTex(final[key].error)} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <details className="obs-details">
        <summary>Jak se chyba počítá</summary>
        <p className="mt-2 text-sm text-[var(--nm-muted)]">Ve stejném čase měříme odchylku polohy i rychlosti od přesného řešení.</p>
        <MathFormula display className="mt-2 text-sm"
          label="Eukleidovská chyba polohy a rychlosti"
          tex={String.raw`E_n=\sqrt{(x_n-\cos t_n)^2+(v_n+\sin t_n)^2}`} />
      </details>
    </div>
  );
}

export function StudyOdeExercise() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
        className={`${control} self-start text-[var(--nm-accent)]`}>
        Otevřít srovnání Euler a RK4
      </button>
      {createPortal(
        <NeuModal open={open} onClose={() => setOpen(false)} title="Euler a RK4: globální chyba" wide>
          <OdeComparison />
        </NeuModal>,
        document.body,
      )}
    </>
  );
}
