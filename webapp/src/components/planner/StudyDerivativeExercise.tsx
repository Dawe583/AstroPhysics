import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { MathFormula } from "@/components/ui/MathFormula";
import { NeuModal } from "@/components/ui/NeuModal";
import { DERIVATIVE_POINT, EXACT_DERIVATIVE, derivativeSamples, logError } from "@/lib/study/centralDifference";

const SAMPLES = derivativeSamples();
const FINAL_INDEX = SAMPLES.length - 1;
const APPROACH_END = 12; // The guided secant animation ends at h = 10⁻⁴.
const AMBER = "var(--nm-tone-orange)";
const CYAN = "var(--nm-accent)";
const CONTROL = "nm-btn min-h-11 px-3 text-sm font-semibold";
const FIGURE = "nm-inset min-w-0 space-y-1 rounded-xl p-2 sm:p-3";
const NOTEBOOK_URL = "https://github.com/Dawe583/AstroPhysics/blob/main/notebooks/week01_physics_foundations.ipynb";

const decimalTex = (value: number, digits?: number) =>
  (digits === undefined ? String(value) : value.toFixed(digits)).replace(".", "{,}");
const stepTex = (exponent: number) => `10^{${decimalTex(exponent)}}`;

function scientificTex(value: number) {
  if (value === 0) return "0";
  const [mantissa, exponent] = value.toExponential(2).split("e");
  return `${mantissa.replace(".", "{,}")}\\times 10^{${Number(exponent)}}`;
}

const sinAtPoint = Math.sin(DERIVATIVE_POINT);
const secantX = (x: number) => 180 + 1280 * (x - DERIVATIVE_POINT);
const secantY = (y: number) => 65 - 850 * (y - sinAtPoint);
const curve = Array.from({ length: 33 }, (_, index) => {
  const x = DERIVATIVE_POINT - 0.12 + index * 0.24 / 32;
  return `${secantX(x)},${secantY(Math.sin(x))}`;
}).join(" ");

function SecantPlot({ h, animate }: { h: number; animate: boolean }) {
  const left = DERIVATIVE_POINT - h;
  const right = DERIVATIVE_POINT + h;
  const lx = secantX(left), ly = secantY(Math.sin(left));
  const rx = secantX(right), ry = secantY(Math.sin(right));
  const transition = { duration: animate ? 0.22 : 0, ease: "linear" } as const;

  return (
    <figure className={FIGURE}>
      <figcaption className="flex flex-wrap items-center justify-between gap-1 text-xs">
        <span className="font-semibold">Sečna a tečna</span>
        <span className="text-[var(--nm-muted)]"><MathFormula tex={String.raw`f(x)=\sin x`} /></span>
      </figcaption>
      <svg viewBox="0 0 360 132" className="block h-auto w-full" role="img" aria-label="Sečna a analytická tečna k sinusovce v bodě jedna">
        <line x1="180" x2="180" y1="8" y2="124" stroke="var(--nm-muted)" strokeDasharray="3 5" opacity=".45" />
        <polyline points={curve} fill="none" stroke="var(--nm-muted)" strokeWidth="2" />
        <line x1="26.4" x2="333.6" y1={secantY(sinAtPoint - 0.12 * EXACT_DERIVATIVE)}
          y2={secantY(sinAtPoint + 0.12 * EXACT_DERIVATIVE)} stroke={CYAN} strokeWidth="2" strokeDasharray="5 4" />
        <motion.line initial={false} animate={{ x1: lx, y1: ly, x2: rx, y2: ry }} transition={transition}
          stroke={AMBER} strokeWidth="3" />
        <circle cx="180" cy="65" r="4" fill="none" stroke={CYAN} strokeWidth="2" />
        <motion.circle data-testid="secant-left" initial={false} animate={{ cx: lx, cy: ly }}
          transition={transition} r="4" fill={AMBER} />
        <motion.circle initial={false} animate={{ cx: rx, cy: ry }} transition={transition}
          r="4" fill={AMBER} />
      </svg>
      <div className="flex flex-wrap gap-x-4 text-xs text-[var(--nm-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="w-4 border-t-2" style={{ borderColor: AMBER }} />Sečna
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="w-4 border-t-2 border-dashed" style={{ borderColor: CYAN }} />Tečna
        </span>
      </div>
    </figure>
  );
}

const errorLogs = SAMPLES.map(({ error }) => logError(error));
const positiveLogs = errorLogs.filter((value): value is number => value !== null);
const lowLog = Math.floor(Math.min(-12, ...positiveLogs));
const highLog = Math.ceil(Math.max(-3, ...positiveLogs));
const errorX = (index: number) => 31 + 318 * index / FINAL_INDEX;
const errorY = (log: number) => 10 + 108 * (highLog - log) / (highLog - lowLog);
const guideConstant = Math.log10(Math.abs(EXACT_DERIVATIVE) / 6);
const guideEnd = Math.min(FINAL_INDEX, 4 * (-1 - (lowLog - guideConstant) / 2));

function ErrorPlot({ index }: { index: number }) {
  const selected = errorLogs[index];
  const ticks = [highLog, Math.round((highLog + lowLog) / 2), lowLog];

  return (
    <figure className={FIGURE}>
      <figcaption className="flex flex-wrap items-center justify-between gap-1 text-xs">
        <span className="font-semibold">Absolutní chyba</span>
        <span className="text-[var(--nm-muted)]"><MathFormula tex={String.raw`\log_{10} E_h`} /></span>
      </figcaption>
      <svg viewBox="0 0 360 132" className="block h-auto w-full" role="img" aria-label="Absolutní chyba v logaritmických souřadnicích">
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1="31" x2="349" y1={errorY(tick)} y2={errorY(tick)} stroke="var(--nm-muted)" opacity=".26" />
            <text x="25" y={errorY(tick) + 4} textAnchor="end" fontSize="12" fill="var(--nm-muted)">{tick}</text>
          </g>
        ))}
        <line x1={errorX(0)} x2={errorX(guideEnd)} y1={errorY(guideConstant - 2)}
          y2={errorY(guideConstant - 2 - guideEnd / 2)} stroke={CYAN} strokeWidth="1.6" strokeDasharray="5 5" />
        <line x1={errorX(index)} x2={errorX(index)} y1="10" y2="118"
          stroke="var(--nm-muted)" strokeDasharray="3 5" />
        {errorLogs.map((value, i) => value !== null && (
          <circle key={i} cx={errorX(i)} cy={errorY(value)}
            r={Number.isInteger(SAMPLES[i].exponent) ? 3.5 : 2} fill={AMBER} />
        ))}
        {selected !== null && (
          <circle cx={errorX(index)} cy={errorY(selected)} r="6" fill="none" stroke="var(--nm-text)" strokeWidth="1.5" />
        )}
      </svg>
      <div className="flex items-center justify-between pl-[8%] pr-[3%] text-xs text-[var(--nm-muted)]">
        <MathFormula tex={stepTex(SAMPLES[0].exponent)} />
        <span>Menší krok →</span>
        <MathFormula tex={stepTex(SAMPLES[FINAL_INDEX].exponent)} />
      </div>
    </figure>
  );
}

function DerivativeComparison() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sliderId = useId();
  const sample = SAMPLES[index];

  useEffect(() => {
    if (!playing || reducedMotion || index >= APPROACH_END) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === APPROACH_END) setPlaying(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [index, playing, reducedMotion]);

  function togglePlayback() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (index >= APPROACH_END) setIndex(0);
    setPlaying(true);
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <p className="text-sm leading-relaxed text-[var(--nm-muted)]">
        V bodě <MathFormula tex="x_0=1" /> porovnej směrnici sečny s analytickou derivací{" "}
        <span className="whitespace-nowrap"><MathFormula tex={String.raw`f'(1)=\cos(1)`} />.</span>
      </p>

      <div>
        <div className="flex items-center justify-between gap-2 text-sm">
          <label htmlFor={sliderId} className="font-semibold">Velikost kroku</label>
          <span aria-hidden="true"><MathFormula tex={`h=${stepTex(sample.exponent)}`} /></span>
        </div>
        <input id={sliderId} type="range" min="0" max={FINAL_INDEX} step="1" value={index}
          aria-valuetext={`10 na ${sample.exponent.toLocaleString("cs-CZ").replace("-", "−")}`}
          className="block h-11 w-full accent-[var(--nm-accent)]"
          onChange={(event) => { setPlaying(false); setIndex(Number(event.target.value)); }} />
        {!reducedMotion && (
          <button type="button" className={`${CONTROL} text-[var(--nm-accent)]`} onClick={togglePlayback}>
            {playing ? "Pozastavit" : "Přehrát přiblížení"}
          </button>
        )}
      </div>

      <section aria-label="Měření derivace">
        <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
          <div className="nm-inset min-w-0 rounded-lg p-2">
            <dt className="text-xs text-[var(--nm-muted)]">Centrální diference</dt>
            <dd>{sample.slope === null ? "Nelze spočítat" : <MathFormula tex={decimalTex(sample.slope, 12)} />}</dd>
          </div>
          <div className="nm-inset min-w-0 rounded-lg p-2">
            <dt className="text-xs text-[var(--nm-muted)]">Analytická derivace</dt>
            <dd><MathFormula tex={decimalTex(EXACT_DERIVATIVE, 12)} /></dd>
          </div>
          <div className="nm-inset min-w-0 rounded-lg p-2">
            <dt className="text-xs text-[var(--nm-muted)]">Absolutní chyba</dt>
            <dd>{sample.error === null ? "Nelze spočítat" : <MathFormula tex={scientificTex(sample.error)} />}</dd>
          </div>
        </dl>
      </section>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
        <SecantPlot h={sample.h} animate={!reducedMotion} />
        <ErrorPlot index={index} />
      </div>

      {errorLogs[index] === null && (
        <p className="text-xs text-[var(--nm-muted)]">Pro tento krok není k dispozici kladná konečná hodnota pro logaritmickou osu.</p>
      )}
      <p className="text-xs leading-relaxed text-[var(--nm-muted)]">
        Čárkovaná čára v grafu chyby ukazuje vedoucí člen aproximace <MathFormula tex={String.raw`|\cos(1)|\,h^2/6`} />.
        U malých kroků odečítáme téměř stejné hodnoty, takže zaokrouhlování rozkolísá naměřenou chybu.
        Větší body jsou kroky z <a href={NOTEBOOK_URL} target="_blank" rel="noopener noreferrer" className="text-[var(--nm-accent)] underline">notebooku</a>,
        menší jsou dopočtené mezi nimi.
      </p>
      <MathFormula display className="text-sm" label="Centrální diference a její absolutní chyba"
        tex={String.raw`D_h=\frac{\sin(1+h)-\sin(1-h)}{2h},\qquad E_h=|D_h-\cos(1)|`} />
    </div>
  );
}

export function StudyDerivativeExercise() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
        className={`${CONTROL} self-start text-[var(--nm-accent)]`}>
        Otevřít centrální diferenci
      </button>
      {createPortal(
        <NeuModal open={open} onClose={() => setOpen(false)} title="Centrální diference: jak zvolit krok" wide>
          <DerivativeComparison />
        </NeuModal>,
        document.body,
      )}
    </>
  );
}
