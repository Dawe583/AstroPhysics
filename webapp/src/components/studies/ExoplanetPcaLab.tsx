import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import exoplanetMassRadius from "@/data/exo-mass-radius.json";
import { NeuModal } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { computeMassRadiusPca, type MassRadiusPlanet, type PcaMethod } from "@/lib/studies/exoplanetPca";

const sourceRows: MassRadiusPlanet[] = exoplanetMassRadius.planets.filter((row): row is [string, number, number, string] =>
  row.length === 4 && typeof row[0] === "string" && typeof row[1] === "number" && typeof row[2] === "number" && typeof row[3] === "string",
);
const number = new Intl.NumberFormat("cs-CZ");
const percent = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 1 });

interface ExoplanetPcaLabProps {
  open: boolean;
  onClose: () => void;
}

function projectPoint(value: number, min: number, max: number, start: number, size: number): number {
  return start + ((value - min) / (max - min)) * size;
}

function MassRadiusPlot({ result }: { result: NonNullable<ReturnType<typeof computeMassRadiusPca>> }) {
  const width = 720;
  const height = 390;
  const margin = { left: 76, right: 24, top: 24, bottom: 62 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const xValues = result.planets.map((planet) => Math.log10(planet[1]));
  const yValues = result.planets.map((planet) => Math.log10(planet[2]));
  const xSpread = Math.max(...xValues) - Math.min(...xValues);
  const ySpread = Math.max(...yValues) - Math.min(...yValues);
  const xMin = Math.min(...xValues) - xSpread * 0.08;
  const xMax = Math.max(...xValues) + xSpread * 0.08;
  const yMin = Math.min(...yValues) - ySpread * 0.08;
  const yMax = Math.max(...yValues) + ySpread * 0.08;
  const x = (value: number) => projectPoint(value, xMin, xMax, margin.left, plotWidth);
  const y = (value: number) => margin.top + plotHeight - projectPoint(value, yMin, yMax, 0, plotHeight);
  const sampleStep = Math.max(1, Math.ceil(result.count / 850));
  const sample = result.planets.filter((_, index) => index % sampleStep === 0);
  const axisLine = (component: readonly [number, number], label: string, color: string, dashed = false) => {
    const endX = result.meanLogMass + component[0] * result.sdLogMass * 2.2;
    const endY = result.meanLogRadius + component[1] * result.sdLogRadius * 2.2;
    return (
      <g key={label}>
        <line
          x1={x(result.meanLogMass)} y1={y(result.meanLogRadius)}
          x2={x(endX)} y2={y(endY)} stroke={color} strokeWidth="3"
          strokeDasharray={dashed ? "7 5" : undefined} markerEnd="url(#pca-arrow)"
        />
        <text x={x(endX)} y={y(endY) - 9} fill={color} fontSize="13" fontWeight="700">{label}</text>
      </g>
    );
  };

  return (
    <figure className="min-w-0" aria-labelledby="pca-plot-caption">
      <svg
        className="pca-plot block h-auto w-full overflow-visible"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-labelledby="pca-plot-title pca-plot-description"
      >
        <title id="pca-plot-title">Hmotnost a poloměr exoplanet s hlavními komponentami PCA</title>
        <desc id="pca-plot-description">Logaritmický bodový graf vybraného vzorku. Plná šipka je první hlavní komponenta, čárkovaná druhá. PCA počítá všech {number.format(result.count)} záznamů, graf zobrazuje nejvýše 850 bodů.</desc>
        <defs>
          <marker id="pca-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
          </marker>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const px = margin.left + plotWidth * fraction;
          const py = margin.top + plotHeight * fraction;
          const xTick = xMin + (xMax - xMin) * fraction;
          const yTick = yMax - (yMax - yMin) * fraction;
          return (
            <g key={fraction} aria-hidden="true">
              <line x1={px} y1={margin.top} x2={px} y2={margin.top + plotHeight} stroke="var(--nm-glass-border)" strokeDasharray="3 5" />
              <line x1={margin.left} y1={py} x2={margin.left + plotWidth} y2={py} stroke="var(--nm-glass-border)" strokeDasharray="3 5" />
              <text x={px} y={margin.top + plotHeight + 21} fill="var(--nm-muted)" fontSize="11" textAnchor="middle">{xTick.toFixed(1)}</text>
              <text x={margin.left - 9} y={py + 4} fill="var(--nm-muted)" fontSize="11" textAnchor="end">{yTick.toFixed(1)}</text>
            </g>
          );
        })}
        <line x1={margin.left} y1={margin.top + plotHeight} x2={margin.left + plotWidth} y2={margin.top + plotHeight} stroke="var(--nm-muted)" />
        <line x1={margin.left} y1={margin.top} x2={margin.left} y2={margin.top + plotHeight} stroke="var(--nm-muted)" />
        {sample.map((planet) => (
          <circle
            key={planet[0]}
            cx={x(Math.log10(planet[1]))}
            cy={y(Math.log10(planet[2]))}
            r="2.3"
            fill="var(--nm-accent)"
            fillOpacity="0.42"
          >
            <title>{`${planet[0]} · ${planet[1]} M⊕ · ${planet[2]} R⊕ · ${planet[3]}`}</title>
          </circle>
        ))}
        {axisLine(result.components[0], "PC1", "var(--nm-accent)")}
        {axisLine(result.components[1], "PC2", "var(--nm-tone-orange)", true)}
        <text x={margin.left + plotWidth / 2} y={height - 10} fill="var(--nm-text)" fontSize="12" textAnchor="middle">log₁₀ (hmotnost / M⊕)</text>
        <text transform={`translate(18 ${margin.top + plotHeight / 2}) rotate(-90)`} fill="var(--nm-text)" fontSize="12" textAnchor="middle">log₁₀ (poloměr / R⊕)</text>
      </svg>
      <figcaption id="pca-plot-caption" className="mt-2 text-xs text-[var(--nm-muted)]">
        PCA používá všechny záznamy ve filtru; pro přehlednost graf vykresluje nejvýše 850 deterministicky vzorkovaných bodů.
      </figcaption>
      <table className="sr-only">
        <caption>Prvních pět zobrazených exoplanet</caption>
        <thead><tr><th>Planeta</th><th>Hmotnost v hmotnostech Země</th><th>Poloměr v poloměrech Země</th><th>Metoda objevu</th></tr></thead>
        <tbody>{sample.slice(0, 5).map((planet) => <tr key={planet[0]}><th>{planet[0]}</th><td>{planet[1]}</td><td>{planet[2]}</td><td>{planet[3]}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

export function ExoplanetPcaLab({ open, onClose }: ExoplanetPcaLabProps) {
  const [method, setMethod] = useState<PcaMethod>("all");
  const result = useMemo(() => computeMassRadiusPca(sourceRows, method), [method]);

  const modal = (
    <NeuModal open={open} onClose={onClose} title="PCA skutečných exoplanet" wide className="max-w-5xl">
      <div className="space-y-5">
        <p className="text-sm text-[var(--nm-muted)]">
          Jak spolu souvisejí hmotnost a poloměr planet? Promítneme katalog NASA do dvou logaritmických veličin a najdeme směry největšího rozptylu.
        </p>

        <label className="flex max-w-md flex-col gap-2 text-sm font-medium" htmlFor="pca-method">
          Metoda objevu
          <select
            id="pca-method"
            aria-label="Metoda objevu exoplanet"
            className="nm-btn min-h-11 w-full bg-transparent px-3 py-2 text-sm"
            value={method}
            onChange={(event) => setMethod(event.target.value as PcaMethod)}
          >
            <option value="all">Všechny dostupné metody</option>
            <option value="Transit">Tranzit</option>
            <option value="Radial Velocity">Radiální rychlosti</option>
          </select>
        </label>

        {result ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" aria-live="polite" aria-atomic="true">
              <div className="nm-inset rounded-xl p-4">
                <div className="text-xs text-[var(--nm-muted)]">Planety s oběma měřeními</div>
                <strong className="mono mt-1 block text-xl">{number.format(result.count)}</strong>
              </div>
              <div className="nm-inset rounded-xl p-4">
                <div className="text-xs text-[var(--nm-muted)]">Rozptyl zachycený PC1</div>
                <strong className="mono mt-1 block text-xl">{percent.format(result.explainedVariance[0] * 100)} %</strong>
              </div>
              <div className="nm-inset rounded-xl p-4">
                <div className="text-xs text-[var(--nm-muted)]">Korelace v log prostoru</div>
                <strong className="mono mt-1 block text-xl">r = {result.correlation.toFixed(3)}</strong>
              </div>
            </div>

            <div className="nm-inset rounded-xl p-3 sm:p-4">
              <MassRadiusPlot result={result} />
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs" aria-label="Legenda komponent">
                <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 bg-[var(--nm-accent)]" aria-hidden="true" /> PC1 · λ = {result.eigenvalues[0].toFixed(3)} · {percent.format(result.explainedVariance[0] * 100)} %</span>
                <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 border-t-2 border-dashed border-[var(--nm-tone-orange)]" aria-hidden="true" /> PC2 · λ = {result.eigenvalues[1].toFixed(3)} · {percent.format(result.explainedVariance[1] * 100)} %</span>
              </div>
            </div>

            <section aria-labelledby="pca-method-heading" className="space-y-3">
              <h4 id="pca-method-heading" className="font-semibold">Od logaritmu k vlastním vektorům</h4>
              <p className="text-sm text-[var(--nm-muted)]">Rozsahy hmotností i poloměrů jsou velmi široké, proto pracujeme s dekadickým logaritmem a každou osu centrovaně škálujeme na jednotkový rozptyl. Jinak by větší číselný rozsah jedné veličiny určoval směr PCA.</p>
              <div className="space-y-2 overflow-hidden rounded-xl border border-[var(--nm-glass-border)] p-3 sm:p-4">
                <MathFormula tex="x=\log_{10}(M/M_\oplus),\qquad y=\log_{10}(R/R_\oplus),\qquad z_j=(x_j-\bar{x}_j)/\sigma_j" display label="Logaritmické a standardizované proměnné" />
                <MathFormula tex="C=\frac{1}{N}Z^\mathsf{T}Z,\qquad C\mathbf{v}_k=\lambda_k\mathbf{v}_k,\qquad f_k=\frac{\lambda_k}{\sum_j\lambda_j}" display label="Kovariance, vlastní vektor a podíl vysvětleného rozptylu" />
              </div>
              <p className="text-sm text-[var(--nm-muted)]">První směr PC1 zachytí největší rozptyl v katalogu; druhý PC2 je na něj kolmý a zachytí zbytek. Podíl rozptylu je podmíněný touto vybranou dvourozměrnou tabulkou.</p>
            </section>

            <aside className="rounded-xl border border-[var(--nm-glass-border)] p-4 text-sm">
              <h4 className="mb-1 font-semibold">Jak výsledek číst</h4>
              <p className="text-[var(--nm-muted)]">PCA popisuje strukturu tohoto výběru, ne fyzikální zákon ani příčinu. Archivní katalog je zatížen výběrovými efekty; tento pohled nezapočítává nejistoty měření a neúplnost detekcí.</p>
            </aside>
            <p className="text-xs text-[var(--nm-muted)]">Zdroj: NASA Exoplanet Archive, snapshot pscomppars stažený 8. 12. 2026; data v tomto repozitáři: <code>src/data/exo-mass-radius.json</code>. M a R jsou v jednotkách Země.</p>
          </>
        ) : (
          <p role="status" className="rounded-xl p-4 text-sm text-[var(--nm-muted)]">Tento filtr nemá alespoň dvě platná měření s rozptylem v obou veličinách.</p>
        )}
      </div>
    </NeuModal>
  );
  return typeof document === "undefined" ? modal : createPortal(modal, document.body);
}
