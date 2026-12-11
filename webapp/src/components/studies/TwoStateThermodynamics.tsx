import { useId, useState } from "react";
import { MathFormula } from "@/components/ui/MathFormula";
import { NeuCard } from "@/components/ui";
import { useI18n } from "@/lib/i18n/store";
import { twoStateValues } from "@/lib/studies/twoState";

const PLOT_MIN = 0.05;
const PLOT_MAX = 2.5;
const PLOT_WIDTH = 620;
const PLOT_HEIGHT = 220;
const PAD = { left: 44, right: 14, top: 16, bottom: 34 };

function capacityAtRatio(temperatureOverGapK: number) {
  const x = 1 / temperatureOverGapK;
  const e = Math.exp(-x);
  const p = e / (1 + e);
  return x * x * p * (1 - p);
}

export function TwoStateThermodynamics() {
  const { language, t } = useI18n();
  const id = useId();
  const [gap, setGap] = useRangeState(100);
  const [temperature, setTemperature] = useRangeState(100);
  const values = twoStateValues(gap, temperature);
  const ratio = temperature / gap;
  const innerWidth = PLOT_WIDTH - PAD.left - PAD.right;
  const innerHeight = PLOT_HEIGHT - PAD.top - PAD.bottom;
  const xPosition = (x: number) => PAD.left + ((x - PLOT_MIN) / (PLOT_MAX - PLOT_MIN)) * innerWidth;
  const yPosition = (y: number) => PAD.top + innerHeight - (y / 0.5) * innerHeight;
  const path = Array.from({ length: 100 }, (_, index) => {
    const x = PLOT_MIN + (index / 99) * (PLOT_MAX - PLOT_MIN);
    return `${index === 0 ? "M" : "L"}${xPosition(x).toFixed(2)},${yPosition(capacityAtRatio(x)).toFixed(2)}`;
  }).join(" ");
  const markerVisible = ratio >= PLOT_MIN && ratio <= PLOT_MAX;
  const isEnglish = language === "en";

  return (
    <section className="mt-8" aria-labelledby={`${id}-title`} lang={language}>
      <NeuCard variant="raised" className="p-4 sm:p-6">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--nm-accent)]">{t("Week 10 · statistical physics")}</p>
          <h2 id={`${id}-title`} className="mt-1 text-xl font-bold text-[var(--nm-text)]">{t("A two-state system: where does entropy come from?")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--nm-muted)]">{t("Imagine one particle that can occupy a ground state with energy 0 or an excited state with energy Δ. At low temperature the ground state dominates; heating makes the two outcomes more equally likely. Entropy measures the uncertainty in that equilibrium distribution.")}</p>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.9fr)]">
          <div className="min-w-0 space-y-4">
            <label className="block text-sm font-semibold" htmlFor={`${id}-gap`}>
              {t("Energy gap Δ/kB")} <span className="mono text-[var(--nm-accent)]">{gap} K</span>
              <input id={`${id}-gap`} className="mt-2 block w-full accent-[var(--nm-accent)]" type="range" min="5" max="500" step="5" value={gap} onChange={(event) => setGap(Number(event.target.value))} aria-describedby={`${id}-gap-help`} />
              <span id={`${id}-gap-help`} className="mt-1 block text-xs font-normal text-[var(--nm-muted)]">{t("The energy spacing expressed as a temperature; larger gaps need more heat to populate the upper state.")}</span>
            </label>
            <label className="block text-sm font-semibold" htmlFor={`${id}-temperature`}>
              {t("Bath temperature T")} <span className="mono text-[var(--nm-accent)]">{temperature} K</span>
              <input id={`${id}-temperature`} className="mt-2 block w-full accent-[var(--nm-accent)]" type="range" min="1" max="1000" step="1" value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} />
            </label>
            <div className="nm-inset rounded-xl p-3">
              <p className="mb-2 text-xs font-semibold">{t("Equilibrium populations")}</p>
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-[var(--nm-muted)]">{t("Ground state E₀ = 0")}</p><p className="mono text-lg font-bold">{(1 - values.excitedProbability).toFixed(3)}</p></div>
                <div><p className="text-xs text-[var(--nm-muted)]">{t("Excited state E₁ = Δ")}</p><p className="mono text-lg font-bold">{values.excitedProbability.toFixed(3)}</p></div>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--nm-surface)]" role="img" aria-label={isEnglish ? `Excited-state probability ${values.excitedProbability.toFixed(3)}` : `Pravděpodobnost excitovaného stavu ${values.excitedProbability.toFixed(3)}`}>
                <div className="h-full rounded-full bg-[var(--nm-accent)]" style={{ width: `${values.excitedProbability * 100}%` }} />
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-[color-mix(in_srgb,var(--nm-text)_12%,transparent)] p-3">
            <p className="text-xs font-semibold">{t("Heat capacity shows when the system can absorb energy")}</p>
            <svg className="mt-2 block h-auto w-full" viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`} role="img" aria-label={isEnglish ? "Dimensionless heat capacity has a single Schottky peak at intermediate temperature" : "Bezrozměrná tepelná kapacita má při střední teplotě Schottkyho maximum"}>
              <line x1={PAD.left} y1={yPosition(0)} x2={PLOT_WIDTH - PAD.right} y2={yPosition(0)} stroke="currentColor" opacity=".35" />
              <line x1={PAD.left} y1={yPosition(0.5)} x2={PAD.left} y2={yPosition(0)} stroke="currentColor" opacity=".35" />
              <path d={path} fill="none" stroke="var(--nm-accent)" strokeWidth="4" strokeLinecap="round" />
              {markerVisible && <circle cx={xPosition(ratio)} cy={yPosition(capacityAtRatio(ratio))} r="7" fill="var(--nm-tone-orange)" stroke="var(--nm-surface)" strokeWidth="3" />}
              <text x={PAD.left} y={PLOT_HEIGHT - 8} fill="currentColor" fontSize="13">0.05</text>
              <text x={PLOT_WIDTH - PAD.right} y={PLOT_HEIGHT - 8} fill="currentColor" fontSize="13" textAnchor="end">2.5</text>
              <text x={PLOT_WIDTH / 2} y={PLOT_HEIGHT - 8} fill="currentColor" fontSize="13" textAnchor="middle">{isEnglish ? "kBT / Δ" : "kBT / Δ"}</text>
              <text x="8" y={PAD.top + 8} fill="currentColor" fontSize="13">0.5</text>
              <text x="28" y={yPosition(0) + 4} fill="currentColor" fontSize="13">0</text>
            </svg>
            <p className="text-xs leading-relaxed text-[var(--nm-muted)]">{t("The peak is the Schottky anomaly: near this temperature both levels are populated enough for a small temperature change to alter the mean energy. The curve falls at both extremes.")}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric label={t("Mean energy / Δ")} value={values.meanEnergyFraction.toFixed(3)} />
          <Metric label={t("Entropy / kB")} value={values.entropyOverBoltzmann.toFixed(3)} />
          <Metric label={t("Heat capacity / kB")} value={values.heatCapacityOverBoltzmann.toFixed(3)} />
          <Metric label={t("Temperature ratio kBT/Δ")} value={ratio.toFixed(3)} />
        </div>

        <details className="mt-4 rounded-xl border border-[color-mix(in_srgb,var(--nm-text)_12%,transparent)] p-3">
          <summary className="cursor-pointer text-sm font-semibold">{t("Derive the values")}</summary>
          <div className="mt-3 grid min-w-0 gap-3 text-sm text-[var(--nm-muted)] sm:grid-cols-2">
            <div className="min-w-0"><p>{t("Boltzmann weights set the excited-state probability:")}</p><MathFormula tex="p_1=\frac{e^{-\Delta/(k_B T)}}{1+e^{-\Delta/(k_B T)}},\qquad Z=1+e^{-\Delta/(k_B T)}" display label={isEnglish ? "Boltzmann probability and partition function" : "Boltzmannova pravděpodobnost a stavová suma"} /></div>
            <div className="min-w-0"><p>{t("For these two outcomes, the Gibbs entropy is:")}</p><MathFormula tex="S=-k_B\big[p_1\ln p_1+(1-p_1)\ln(1-p_1)\big]" display label={isEnglish ? "Gibbs entropy for two states" : "Gibbsova entropie dvou stavů"} /></div>
            <div className="min-w-0"><p>{t("The mean energy and constant-volume heat capacity per particle are:")}</p><MathFormula tex="U=\Delta p_1,\qquad \frac{C_V}{k_B}=\left(\frac{\Delta}{k_B T}\right)^2p_1(1-p_1)" display label={isEnglish ? "Mean energy and heat capacity equations" : "Rovnice střední energie a tepelné kapacity"} /></div>
            <p className="sm:col-span-2">{t("At low T, p₁ and S approach zero. At high T the two levels become equally likely, U approaches Δ/2 and S approaches kB ln 2. This is an ideal single-particle equilibrium model; real materials can have many levels and interactions.")}</p>
          </div>
        </details>
      </NeuCard>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="nm-inset min-w-0 rounded-lg p-2"><p className="text-xs text-[var(--nm-muted)]">{label}</p><p className="mono mt-1 truncate text-base font-bold" aria-live="polite">{value}</p></div>;
}

function useRangeState(initialValue: number): [number, (value: number) => void] {
  const [value, setValue] = useState(initialValue);
  return [value, setValue];
}
