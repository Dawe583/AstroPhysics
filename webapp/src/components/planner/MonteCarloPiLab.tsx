import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MathFormula } from "@/components/ui/MathFormula";
import { biasedPiExpectation, createSeededRandom, estimatePi, piStandardError } from "@/lib/study/monteCarlo";

type Point = { x: number; y: number; hit: boolean };
const PLOT_ORIGIN = 20;
const PLOT_SIZE = 280;
const MAX_VISIBLE_POINTS = 650;
const SYSTEMATIC_RADIUS = 0.95;
const SAMPLE_TARGETS = [500, 1_000, 3_000, 5_000];

function circleArc(radius: number): string {
  const scaled = PLOT_SIZE * radius;
  return `M ${PLOT_ORIGIN} ${PLOT_ORIGIN + PLOT_SIZE - scaled} A ${scaled} ${scaled} 0 0 1 ${PLOT_ORIGIN + scaled} ${PLOT_ORIGIN + PLOT_SIZE}`;
}

function short(value: number | null, digits = 4): string {
  return value === null ? "—" : value.toLocaleString("cs-CZ", { maximumFractionDigits: digits });
}

export function MonteCarloPiLab() {
  const [seedText, setSeedText] = useState("42");
  const parsedSeed = Number(seedText);
  const seedIsValid = Number.isInteger(parsedSeed) && parsedSeed >= 0 && parsedSeed <= 4_294_967_295;
  const [target, setTarget] = useState(1_000);
  const [biased, setBiased] = useState(false);
  const [samples, setSamples] = useState(0);
  const [hits, setHits] = useState(0);
  const [points, setPoints] = useState<Point[]>([]);
  const [running, setRunning] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const random = useRef(createSeededRandom(42));

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener?.("change", update);
    return () => preference.removeEventListener?.("change", update);
  }, []);

  const reset = useCallback(() => {
    random.current = createSeededRandom(seedIsValid ? parsedSeed : 42);
    setSamples(0);
    setHits(0);
    setPoints([]);
    setRunning(false);
  }, [parsedSeed, seedIsValid]);

  const addSamples = useCallback((requested: number) => {
    const count = Math.min(requested, target - samples);
    if (count <= 0) {
      setRunning(false);
      return;
    }

    const radius = biased ? SYSTEMATIC_RADIUS : 1;
    let batchHits = 0;
    const batch: Point[] = [];
    for (let index = 0; index < count; index += 1) {
      const x = random.current();
      const y = random.current();
      const hit = x * x + y * y <= radius * radius;
      if (hit) batchHits += 1;
      batch.push({ x, y, hit });
    }
    setSamples((current) => current + count);
    setHits((current) => current + batchHits);
    setPoints((current) => [...current, ...batch]);
  }, [biased, samples, target]);

  useEffect(() => {
    if (!running || reducedMotion) return;
    if (samples >= target) {
      setRunning(false);
      return;
    }
    const timer = window.setInterval(() => addSamples(Math.min(20, target - samples)), 90);
    return () => window.clearInterval(timer);
  }, [addSamples, reducedMotion, running, samples, target]);

  const plottedPoints = useMemo(() => {
    if (points.length <= MAX_VISIBLE_POINTS) return points;
    const stride = Math.ceil(points.length / MAX_VISIBLE_POINTS);
    return points.filter((_, index) => index % stride === 0).slice(0, MAX_VISIBLE_POINTS);
  }, [points]);

  const piEstimate = estimatePi(samples, hits);
  const probability = (Math.PI * (biased ? SYSTEMATIC_RADIUS ** 2 : 1)) / 4;
  const sigma = piStandardError(samples, probability);
  const sigmaCoefficient = (4 * Math.sqrt(probability * (1 - probability))).toFixed(3);
  const modelLimit = biased ? biasedPiExpectation(SYSTEMATIC_RADIUS) : Math.PI;
  const observedError = piEstimate === null ? null : Math.abs(piEstimate - Math.PI);
  const onRun = () => {
    if (reducedMotion || !seedIsValid) return;
    if (samples >= target) reset();
    setRunning(true);
  };

  const onBiasChange = (checked: boolean) => {
    setBiased(checked);
    reset();
  };

  return (
    <section aria-labelledby="monte-carlo-title" className="study-mc mb-6">
      <div className="nm-raised rounded-2xl p-4 sm:p-6">
        <div className="study-mc-header flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--nm-accent)]">TÝDEN 06 · PRAVDĚPODOBNOST A NEJISTOTY</p>
            <h2 id="monte-carlo-title" className="mt-1 text-xl font-bold">Odhadni π náhodnými body</h2>
            <p className="mt-1 max-w-2xl text-sm text-[var(--nm-muted)]">V jednotkovém čtverci vyber body rovnoměrně náhodně. Podíl bodů v kruhové čtvrtině odhaduje její plochu, a tím i π.</p>
          </div>
          <span className="nm-inset-sm max-w-full shrink-0 rounded-lg px-3 py-1 text-xs font-semibold">Plánovaná brána: náhodná × systematická chyba</span>
        </div>

        <div className="mt-5 grid min-w-0 gap-5 lg:grid-cols-2">
          <div className="min-w-0">
            <svg viewBox="0 0 320 320" role="img" aria-labelledby="mc-plot-title mc-plot-desc" className="mx-auto block aspect-square w-full max-w-[360px] rounded-xl bg-[var(--nm-surface)]">
              <title id="mc-plot-title">Náhodné body v jednotkovém čtverci</title>
              <desc id="mc-plot-desc">Zelené body leží uvnitř vzorkované kruhové čtvrtiny, oranžové body vně. Počet zobrazených bodů může být omezen kvůli přehlednosti.</desc>
              <path d={`M ${PLOT_ORIGIN} ${PLOT_ORIGIN} H ${PLOT_ORIGIN + PLOT_SIZE} V ${PLOT_ORIGIN + PLOT_SIZE} H ${PLOT_ORIGIN} Z`} fill="none" stroke="var(--nm-border)" strokeWidth="1.5" />
              <path d={circleArc(1)} fill="none" stroke="var(--nm-muted)" strokeDasharray={biased ? "4 4" : undefined} strokeWidth="1.5" />
              {biased && <path d={circleArc(SYSTEMATIC_RADIUS)} fill="none" stroke="var(--nm-tone-red)" strokeWidth="2" />}
              {plottedPoints.map((point, index) => (
                <circle
                  key={`${index}-${point.x}-${point.y}`}
                  cx={PLOT_ORIGIN + point.x * PLOT_SIZE}
                  cy={PLOT_ORIGIN + PLOT_SIZE - point.y * PLOT_SIZE}
                  r="2.2"
                  fill={point.hit ? "var(--nm-green)" : "var(--nm-tone-orange)"}
                  fillOpacity="0.78"
                />
              ))}
              <text x="20" y="315" fontSize="10" fill="var(--nm-muted)">0</text>
              <text x="292" y="315" fontSize="10" fill="var(--nm-muted)">1</text>
              <text x="7" y="27" fontSize="10" fill="var(--nm-muted)">1</text>
            </svg>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--nm-muted)]" aria-label="Legenda grafu">
              <span><span aria-hidden="true" className="mr-1 inline-block h-2 w-2 rounded-full bg-[var(--nm-green)]" />Uvnitř</span>
              <span><span aria-hidden="true" className="mr-1 inline-block h-2 w-2 rounded-full bg-[var(--nm-tone-orange)]" />Vně</span>
              {biased && <span>Čárkovaná: ideální hranice · červená: chybný model</span>}
              {points.length > MAX_VISIBLE_POINTS && <span>Zobrazen vzorek {plottedPoints.length} z {points.length} bodů</span>}
            </div>
          </div>

          <div className="study-mc-controls flex min-w-0 flex-col gap-4">
            <div className="study-mc-values grid grid-cols-2 gap-3">
              <div className="nm-inset-sm rounded-xl p-3"><span className="block text-xs text-[var(--nm-muted)]">Počet bodů N</span><output data-testid="mc-samples" aria-label="Počet bodů" className="tnum mono text-2xl font-bold">{samples.toLocaleString("cs-CZ")}</output></div>
              <div className="nm-inset-sm rounded-xl p-3"><span className="block text-xs text-[var(--nm-muted)]">Uvnitř K</span><output aria-label="Počet bodů uvnitř" className="tnum mono text-2xl font-bold">{hits.toLocaleString("cs-CZ")}</output></div>
              <div className="nm-inset-sm rounded-xl p-3"><span className="block text-xs text-[var(--nm-muted)]">Odhad π̂ = 4K/N</span><output aria-label="Odhad pí" className="tnum mono text-2xl font-bold">{short(piEstimate)}</output></div>
              <div className="nm-inset-sm rounded-xl p-3"><span className="block text-xs text-[var(--nm-muted)]">Odchylka od π</span><output aria-label="Absolutní chyba" className="tnum mono text-2xl font-bold">{short(observedError, 5)}</output></div>
            </div>

            <div className="rounded-xl border border-[var(--nm-border)] p-3 text-sm">
              <p className="font-semibold">Výpočet a nejistota</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                <MathFormula tex="\hat{\pi}_N = 4\,\frac{K}{N}" label="Odhad pí se rovná čtyřem krát K lomeno N" />
                <MathFormula tex={String.raw`\sigma_{\hat{\pi}} \approx \frac{${sigmaCoefficient}}{\sqrt{N}}`} label="Standardní chyba odhadu, klesá s odmocninou z počtu vzorků" />
              </div>
              <p className="mt-2 text-xs text-[var(--nm-muted)]">Predikovaná směrodatná chyba: ±{short(sigma, 5)}. Modelový limit: {short(modelLimit, 5)}. Při nezaujatém vzorkování platí p = π/4; směrodatná chyba klesá jako 1/√N.</p>
              {biased && <p className="mt-2 text-xs font-semibold text-[var(--nm-tone-red)]">Záměrná systematická chyba: počítáme body jen do poloměru 0,95, ale odhad stále předpokládá poloměr 1. Více vzorků zmenší náhodnou chybu, tento posun neodstraní.</p>}
              {!biased && <p className="mt-2 text-xs text-[var(--nm-muted)]">Jeden odhad mimo 3σ se může stát náhodou; srovnávej opakované běhy a zkontroluj model, než označíš systematickou chybu.</p>}
            </div>

            <div className="study-mc-fields grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold">Počet vzorků</span>
                <select
                  value={target}
                  onChange={(event) => { setTarget(Number(event.target.value)); reset(); }}
                  className="nm-input min-h-11 px-3 py-2"
                >
                  {SAMPLE_TARGETS.map((count) => <option key={count} value={count}>{count.toLocaleString("cs-CZ")}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-semibold">Seed pro opakování</span>
                <input
                  type="number"
                  min="0"
                  max="4294967295"
                  step="1"
                  value={seedText}
                  onChange={(event) => {
                    const value = event.target.value;
                    const nextSeed = Number(value);
                    setSeedText(value);
                    setRunning(false);
                    setSamples(0);
                    setHits(0);
                    setPoints([]);
                    if (Number.isInteger(nextSeed) && nextSeed >= 0 && nextSeed <= 4_294_967_295) {
                      random.current = createSeededRandom(nextSeed);
                    }
                  }}
                  aria-invalid={!seedIsValid}
                  className="nm-input min-h-11 px-3 py-2"
                />
              </label>
            </div>

            <label className="study-mc-bias flex min-h-11 flex-wrap items-start gap-3 rounded-xl border border-[var(--nm-border)] p-3 text-sm">
              <input type="checkbox" checked={biased} onChange={(event) => onBiasChange(event.target.checked)} aria-label="Ukázat systematickou chybu" className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--nm-accent)]" />
              <span><span className="font-semibold">Ukázat systematickou chybu</span><span className="mt-0.5 block text-xs text-[var(--nm-muted)]">Zmenši přijatý poloměr na 0,95; seed se resetuje.</span></span>
            </label>

            <div className="flex flex-wrap gap-2" aria-label="Ovládání simulace">
              <button type="button" onClick={onRun} disabled={running || reducedMotion || !seedIsValid} className="nm-btn nm-btn-primary min-h-11 rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50">Spustit simulaci</button>
              <button type="button" onClick={() => setRunning(false)} disabled={!running} className="nm-btn min-h-11 rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50" aria-label="Pozastavit simulaci">Pozastavit</button>
              <button type="button" onClick={() => addSamples(1)} disabled={running || samples >= target || !seedIsValid} className="nm-btn min-h-11 rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50">Přidat 1 bod</button>
              <button type="button" onClick={() => addSamples(100)} disabled={running || samples >= target || !seedIsValid} className="nm-btn min-h-11 rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50">Přidat 100 bodů</button>
              <button type="button" onClick={reset} disabled={!seedIsValid} className="nm-btn min-h-11 rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50">Restart se seedem</button>
            </div>
            <p role="status" aria-live="polite" data-testid="mc-status" className="text-sm text-[var(--nm-muted)]">
              {reducedMotion ? "Omezený pohyb je zapnutý. Automatický běh je vypnutý; použij ruční krok nebo dávku 100 bodů." : running ? "Simulace běží. Pozastav ji kdykoli a pokračuj ručně." : "Simulace čeká. Můžeš ji spustit, nebo přidávat body ručně."}
            </p>
            {!seedIsValid && <p className="text-sm text-[var(--nm-tone-red)]">Zadej celé číslo od 0 do 4 294 967 295.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
