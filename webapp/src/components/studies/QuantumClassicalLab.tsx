import { useId, useState } from "react";
import { MathFormula } from "@/components/ui/MathFormula";
import { NeuCard } from "@/components/ui";
import { useI18n } from "@/lib/i18n/store";
import { quantumOscillator } from "@/lib/studies/quantumOscillator";

const W = 620;
const H = 220;
const PAD = { l: 46, r: 14, t: 18, b: 34 };
const X0 = 0.05;
const X1 = 4;

function cvAtThermalRatio(t: number) {
  const x = 1 / t;
  const q = Math.exp(-x);
  const d = -Math.expm1(-x);
  return (x / d) ** 2 * q;
}

export function QuantumClassicalLab() {
  const { language } = useI18n();
  const id = useId();
  const english = language === "en";
  const [gap, setGap] = useState(100);
  const [temperature, setTemperature] = useState(100);
  const [regime, setRegime] = useState<"manual" | "quantum" | "classical">("manual");
  const values = quantumOscillator(gap, temperature);
  const thermalRatio = temperature / gap;
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const px = (x: number) => PAD.l + (x - X0) / (X1 - X0) * innerW;
  const py = (y: number) => PAD.t + innerH - y / 1.1 * innerH;
  const curve = Array.from({ length: 100 }, (_, i) => {
    const x = X0 + i / 99 * (X1 - X0);
    return `${i ? "L" : "M"}${px(x).toFixed(2)},${py(cvAtThermalRatio(x)).toFixed(2)}`;
  }).join(" ");
  const c = (cs: string, en: string) => english ? en : cs;

  return (
    <section className="mt-8 min-w-0" aria-labelledby={`${id}-heading`} lang={language}>
      <NeuCard variant="raised" className="min-w-0 p-4 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--nm-accent)]">{c("Týden 11 · kvantová statistika", "Week 11 · quantum statistics")}</p>
        <h2 id={`${id}-heading`} className="mt-1 text-xl font-bold">{c("Kdy se oscilátor chová klasicky?", "When does an oscillator behave classically?")}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--nm-muted)]">{c(
          "Kvantový oscilátor může měnit energii jen po krocích ħω. Při nízké teplotě téměř nic nevybudí; při vysoké teplotě je mnoho hladin obsazeno a tepelná energie se blíží klasickému výsledku kBT.",
          "A quantum oscillator can change energy only in steps of ħω. At low temperature it is rarely excited; at high temperature many levels are occupied and its thermal energy approaches the classical result kBT.",
        )}</p>

        <div className="mt-5 grid min-w-0 gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-4">
            <label className="block text-sm font-semibold" htmlFor={`${id}-gap`}>
              {c("Kvantová mezera ħω/kB", "Quantum gap ħω/kB")} <span className="mono text-[var(--nm-accent)]">{gap} K</span>
              <input id={`${id}-gap`} className="mt-2 block w-full accent-[var(--nm-accent)]" type="range" min="5" max="500" step="5" value={gap} onChange={(event) => { setGap(Number(event.target.value)); setRegime("manual"); }} />
            </label>
            <label className="block text-sm font-semibold" htmlFor={`${id}-temperature`}>
              {c("Teplota lázně T", "Bath temperature T")} <span className="mono text-[var(--nm-accent)]">{temperature} K</span>
              <input id={`${id}-temperature`} className="mt-2 block w-full accent-[var(--nm-accent)]" type="range" min="1" max="1000" step="1" value={temperature} onChange={(event) => { setTemperature(Number(event.target.value)); setRegime("manual"); }} />
            </label>

            <div className="flex flex-wrap gap-2" role="group" aria-label={c("Porovnat teplotní režimy", "Compare temperature regimes")}>
              <button type="button" className="nm-btn min-h-11 px-3 py-2 text-xs font-semibold" aria-pressed={regime === "quantum"} onClick={() => { setGap(100); setTemperature(10); setRegime("quantum"); }}>{c("Nízká T · kvantový režim", "Low T · quantum regime")}</button>
              <button type="button" className="nm-btn min-h-11 px-3 py-2 text-xs font-semibold" aria-pressed={regime === "classical"} onClick={() => { setGap(10); setTemperature(1000); setRegime("classical"); }}>{c("Vysoká T · klasický limit", "High T · classical limit")}</button>
            </div>

            <div className="nm-inset min-w-0 rounded-xl p-3">
              <p className="text-xs font-semibold">{c("Obsazení hladin", "Level populations")}</p>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {values.levelProbabilities.map((probability, n) => <LevelBar key={n} label={`n=${n}`} value={probability} />)}
                <LevelBar label="n≥5" value={values.probabilityAboveShownLevels} />
              </div>
              <p className="mt-2 text-xs text-[var(--nm-muted)]">{c("Poslední sloupec zahrnuje všechny vyšší hladiny; součet pravděpodobností je 1.", "The last bar groups all higher levels; the probabilities sum to 1.")}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Metric label={c("Tepelná energie / kBT", "Thermal energy / kBT")} value={values.thermalEnergyOverKT.toFixed(3)} />
              <Metric label={c("Tepelná kapacita / kB", "Heat capacity / kB")} value={values.heatCapacityOverBoltzmann.toFixed(3)} />
              <Metric label={c("Střední počet kvant ⟨n⟩", "Mean number of quanta ⟨n⟩")} value={values.meanOccupation.toFixed(3)} />
              <Metric label={c("Nulová energie / ħω", "Zero-point-inclusive energy / ħω")} value={values.totalEnergyOverGap.toFixed(3)} />
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-[color-mix(in_srgb,var(--nm-text)_12%,transparent)] p-3">
            <p className="text-xs font-semibold">{c("Kvantová tepelná kapacita se blíží klasické hodnotě", "Quantum heat capacity approaches the classical value")}</p>
            <svg className="mt-2 block h-auto w-full" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={c("Tepelná kapacita kvantového oscilátoru se při nízké teplotě blíží nule a při vysoké k hodnotě kB", "Quantum oscillator heat capacity rises from zero at low temperature toward the classical value kB")}>
              <line x1={PAD.l} y1={py(0)} x2={W - PAD.r} y2={py(0)} stroke="currentColor" opacity=".35" />
              <line x1={PAD.l} y1={py(1)} x2={W - PAD.r} y2={py(1)} stroke="var(--nm-tone-orange)" strokeDasharray="7 6" strokeWidth="2" />
              <path d={curve} fill="none" stroke="var(--nm-accent)" strokeWidth="4" strokeLinecap="round" />
              {thermalRatio >= X0 && thermalRatio <= X1 && <circle cx={px(thermalRatio)} cy={py(cvAtThermalRatio(thermalRatio))} r="7" fill="var(--nm-tone-orange)" stroke="var(--nm-surface)" strokeWidth="3" />}
              <text x={PAD.l} y={H - 8} fill="currentColor" fontSize="13">0.05</text>
              <text x={W - PAD.r} y={H - 8} fill="currentColor" fontSize="13" textAnchor="end">4</text>
              <text x={W / 2} y={H - 8} fill="currentColor" fontSize="13" textAnchor="middle">kBT / ħω</text>
              <text x="6" y={py(1) - 5} fill="currentColor" fontSize="13">1</text>
              <text x="26" y={py(0) + 4} fill="currentColor" fontSize="13">0</text>
            </svg>
            <p className="text-xs leading-relaxed text-[var(--nm-muted)]">{c("Přerušovaná čára značí klasický limit CV = kB. Bod na křivce sleduje nastavené T a ħω.", "The dashed line marks the classical limit CV = kB. The dot follows the selected T and ħω.")}</p>
          </div>
        </div>

        <details className="mt-4 min-w-0 rounded-xl border border-[color-mix(in_srgb,var(--nm-text)_12%,transparent)] p-3">
          <summary className="cursor-pointer text-sm font-semibold">{c("Odvození a limity", "Derivation and limits")}</summary>
          <div className="mt-3 grid min-w-0 gap-3 text-sm text-[var(--nm-muted)] sm:grid-cols-2">
            <div className="min-w-0"><p>{c("Hladiny energie a stavová suma:", "Energy levels and partition function:")}</p><MathFormula tex="E_n=\hbar\omega(n+\tfrac12),\qquad Z=\frac{e^{-x/2}}{1-e^{-x}},\quad x=\frac{\hbar\omega}{k_B T}" display label={c("Hladiny energie a stavová suma oscilátoru", "Oscillator energy levels and partition function")} /></div>
            <div className="min-w-0"><p>{c("Tepelná energie nad nulovou hladinou:", "Thermal energy above the ground state:")}</p><MathFormula tex="U_{\rm th}=\frac{\hbar\omega}{e^x-1},\qquad \langle E\rangle=\frac{\hbar\omega}{2}+U_{\rm th}" display label={c("Tepelná energie a celková střední energie", "Thermal and total mean energy")} /></div>
            <div className="min-w-0"><p>{c("Tepelná kapacita a klasický limit:", "Heat capacity and the classical limit:")}</p><MathFormula tex="\frac{C_V}{k_B}=\frac{x^2 e^x}{(e^x-1)^2}\xrightarrow[T\gg\hbar\omega/k_B]{}1" display label={c("Tepelná kapacita přechází ke klasické hodnotě", "Heat capacity tends to the classical value")} /></div>
            <p className="sm:col-span-2">{c("Nulová energie ħω/2 zůstává i při T → 0, ale nezávisí na teplotě, proto nepřispívá k CV. Model popisuje jeden harmonický mód v tepelné rovnováze.", "The zero-point energy ħω/2 remains as T → 0, but it is temperature-independent and therefore does not contribute to CV. This model describes one harmonic mode in thermal equilibrium.")}</p>
          </div>
        </details>
      </NeuCard>
    </section>
  );
}

function LevelBar({ label, value }: { label: string; value: number }) {
  return <div className="min-w-0 text-center"><div className="flex h-16 items-end justify-center rounded bg-[var(--nm-surface)]"><div className="w-5 rounded-t bg-[var(--nm-accent)]" style={{ height: `${Math.max(value * 100, value > 0 ? 2 : 0)}%` }} /></div><p className="mono mt-1 text-[10px]">{label}</p><p className="mono text-[10px] text-[var(--nm-muted)]">{value.toFixed(2)}</p></div>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="nm-inset min-w-0 rounded-lg p-2"><p className="text-xs text-[var(--nm-muted)]">{label}</p><p className="mono mt-1 truncate text-base font-bold" aria-live="polite">{value}</p></div>;
}
