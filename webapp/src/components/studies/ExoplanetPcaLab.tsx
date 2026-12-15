import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import exoplanetMassRadius from "@/data/exo-mass-radius.json";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";
import { ArrowSquareOut } from "@/lib/icons";
import "@/styles/exoplanet-pca.css";
import { NeuModal } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { computeMassRadiusPca, type MassRadiusPlanet, type PcaMethod } from "@/lib/studies/exoplanetPca";

const sourceRows: MassRadiusPlanet[] = exoplanetMassRadius.planets.filter((row): row is [string, number, number, string] =>
  row.length === 4 && typeof row[0] === "string" && typeof row[1] === "number" && typeof row[2] === "number" && typeof row[3] === "string",
);
const queryDate = /sync query (\d{4}-\d{2}-\d{2})/.exec(exoplanetMassRadius.source)?.[1];

function usePcaFormat() {
  const language = useI18n(s => s.language);
  const locale = localeTagFor(language);
  const fmt = (n: number, digits = 0) => n.toLocaleString(locale, {
    minimumFractionDigits: digits, maximumFractionDigits: digits,
  });
  return { en: language === "en", fmt };
}

interface ExoplanetPcaLabProps {
  open: boolean;
  onClose: () => void;
}

function projectPoint(value: number, min: number, max: number, start: number, size: number): number {
  return start + ((value - min) / (max - min)) * size;
}

function MassRadiusPlot({ result }: { result: NonNullable<ReturnType<typeof computeMassRadiusPca>> }) {
  const { en, fmt } = usePcaFormat();
  // Leave the data rectangle at 620 × 304. The RV arrows extend above it,
  // and phone tick labels use 26 viewBox units rather than 11.
  const width = 750;
  const height = 456;
  const margin = { left: 106, right: 24, top: 72, bottom: 80 };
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
  const sampling = en
    ? `PCA uses ${fmt(result.count)} rows. The plot shows ${fmt(sample.length)} points, starting with the first row and taking one in every ${sampleStep}.`
    : `Řádků v analýze: ${fmt(result.count)}. Bodů v grafu: ${fmt(sample.length)}. Výběr začíná prvním řádkem a pokračuje krokem ${sampleStep}.`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(fraction => ({
    fraction,
    xTick: fmt(xMin + (xMax - xMin) * fraction, 1),
    yTick: fmt(yMax - (yMax - yMin) * fraction, 1),
  }));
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
        <title id="pca-plot-title">{en ? "Exoplanet mass and radius with principal components" : "Hmotnost a poloměr exoplanet s hlavními komponentami PCA"}</title>
        <desc id="pca-plot-description">{en
          ? "Log mass on the horizontal axis, log radius on the vertical. The solid arrow is PC1, the dashed arrow PC2."
          : "Vodorovně logaritmus hmotnosti, svisle logaritmus poloměru. Plná šipka je PC1, čárkovaná PC2."}</desc>
        <defs>
          <marker id="pca-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
          </marker>
        </defs>
        {ticks.map(({ fraction, xTick, yTick }) => {
          const px = margin.left + plotWidth * fraction;
          const py = margin.top + plotHeight * fraction;
          return (
            <g key={fraction} aria-hidden="true">
              <line x1={px} y1={margin.top} x2={px} y2={margin.top + plotHeight} stroke="var(--nm-glass-border)" strokeDasharray="3 5" />
              <line x1={margin.left} y1={py} x2={margin.left + plotWidth} y2={py} stroke="var(--nm-glass-border)" strokeDasharray="3 5" />
              <text x={px} y={margin.top + plotHeight + 34} fill="var(--nm-muted)" fontSize="11" textAnchor={fraction === 0 ? "start" : fraction === 1 ? "end" : "middle"}>{xTick}</text>
              <text x={margin.left - 9} y={py + 4} fill="var(--nm-muted)" fontSize="11" textAnchor="end">{yTick}</text>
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
        <text x={margin.left + plotWidth / 2} y={height - 10} fill="var(--nm-text)" fontSize="12" textAnchor="middle">log₁₀ ({en ? "mass" : "hmotnost"} / M⊕)</text>
        <text transform={`translate(30 ${margin.top + plotHeight / 2}) rotate(-90)`} fill="var(--nm-text)" fontSize="12" textAnchor="middle">log₁₀ ({en ? "radius" : "poloměr"} / R⊕)</text>
      </svg>
      <dl className="pca-scales">
        <div>
          <dt>{en ? "Mass, left to right" : "Hmotnost zleva doprava"} · log₁₀ (M/M⊕)</dt>
          <dd>{ticks.map(tick => <span key={tick.fraction}>{tick.xTick}</span>)}</dd>
        </div>
        <div>
          <dt>{en ? "Radius, top to bottom" : "Poloměr shora dolů"} · log₁₀ (R/R⊕)</dt>
          <dd>{ticks.map(tick => <span key={tick.fraction}>{tick.yTick}</span>)}</dd>
        </div>
      </dl>
      <table className="sr-only">
        <caption>{en ? "First five plotted exoplanets" : "Prvních pět zobrazených exoplanet"}</caption>
        <thead><tr>
          <th>{en ? "Planet" : "Planeta"}</th>
          <th>{en ? "Mass in Earth masses" : "Hmotnost v hmotnostech Země"}</th>
          <th>{en ? "Radius in Earth radii" : "Poloměr v poloměrech Země"}</th>
          <th>{en ? "Discovery method" : "Metoda objevu"}</th>
        </tr></thead>
        <tbody>{sample.slice(0, 5).map((planet) => <tr key={planet[0]}><th>{planet[0]}</th><td>{planet[1]}</td><td>{planet[2]}</td><td lang="en">{planet[3]}</td></tr>)}</tbody>
      </table>
      <figcaption id="pca-plot-caption" className="mt-2 text-xs text-[var(--nm-muted)]">
        {sampling}
      </figcaption>
    </figure>
  );
}

export function ExoplanetPcaLab({ open, onClose }: ExoplanetPcaLabProps) {
  const { en, fmt } = usePcaFormat();
  const [method, setMethod] = useState<PcaMethod>("all");
  const result = useMemo(() => computeMassRadiusPca(sourceRows, method), [method]);

  const modal = (
    <NeuModal open={open} onClose={onClose} title={en ? "Exoplanet PCA" : "PCA skutečných exoplanet"}
      wide className="pca-lab max-w-5xl">
      <div className="space-y-5">
        <p className="text-sm">{en
          ? "Explore planet mass and radius with principal component analysis (PCA). Switch discovery methods and compare the correlation r with the share of variance captured by PC1."
          : "Jak spolu souvisejí hmotnost a poloměr planet? Vyzkoušej analýzu hlavních komponent (PCA). Změň metodu objevu a porovnej korelaci r s podílem rozptylu, který zachytí PC1."}</p>

        <label className="flex max-w-md flex-col gap-2 text-sm font-medium" htmlFor="pca-method">
          {en ? "Discovery method" : "Metoda objevu"}
          <select
            id="pca-method"
            aria-label={en ? "Exoplanet discovery method" : "Metoda objevu exoplanet"}
            aria-describedby={result ? "pca-filter-note" : undefined}
            className="nm-btn min-h-11 w-full text-sm"
            value={method}
            onChange={(event) => setMethod(event.target.value as PcaMethod)}
          >
            <option value="all">{en ? "All" : "Všechny"}</option>
            <option value="Transit">{en ? "Transit" : "Tranzit"}</option>
            <option value="Radial Velocity">{en ? "Radial velocity" : "Radiální rychlost"}</option>
          </select>
        </label>

        {result ? (
          <>
            <div className="pca-readouts" aria-live="polite" aria-atomic="true">
              <div>
                <span>{en ? "Rows analysed" : "Řádky v analýze"}</span>
                <strong>{fmt(result.count)}</strong>
              </div>
              <div>
                <span>{en ? "Variance captured by PC1" : "Rozptyl zachycený PC1"}</span>
                <strong>{fmt(result.explainedVariance[0] * 100, 1)} %</strong>
              </div>
              <div>
                <span>{en ? "Correlation of log values · r" : "Korelace logaritmů · r"}</span>
                <strong>{fmt(result.correlation, 3)}</strong>
              </div>
            </div>

            <div className="pca-source">
              <h4>{en ? "Two values do not guarantee two independent measurements."
                : "Dvě hodnoty nemusí znamenat dvě nezávislá měření."}</h4>
              <p id="pca-filter-note">{en
                ? "The filter tells you how a planet was found, not how its mass and radius were obtained."
                : "Filtr říká, jak byla planeta objevena, ne jak se určila její hmotnost a poloměr."}</p>
              <p>{en
                ? "NASA can use a mass–radius relation to estimate one missing value from the other. This snapshot does not flag those estimates, so the correlation may partly reflect the relation itself."
                : "NASA může chybějící hodnotu odhadnout z druhé pomocí vztahu mezi hmotností a poloměrem. Tento výřez takové odhady neoznačuje. V korelaci se proto může projevit i použitý vztah."}</p>
              <p className="text-xs">NASA Exoplanet Archive · PSCompPars
                {queryDate && <> · {en ? "TAP query" : "dotaz TAP"} <time dateTime={queryDate}>{queryDate}</time></>}
              </p>
              <a href="https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html" hrefLang="en"
                target="_blank" rel="noopener noreferrer">
                <span>{en ? "How NASA fills missing values" : "Jak NASA doplňuje chybějící údaje"}
                  <span className="sr-only">{en ? " (opens in a new tab)" : " (otevře se na nové kartě)"}</span>
                </span>
                <ArrowSquareOut size={17} aria-hidden="true" />
              </a>
            </div>

            <div className="nm-inset rounded-xl p-3 sm:p-4">
              <MassRadiusPlot result={result} />
              <div className="pca-key">
                <span>PC1 · λ = {fmt(result.eigenvalues[0], 3)} · {fmt(result.explainedVariance[0] * 100, 1)} %</span>
                <span>PC2 · λ = {fmt(result.eigenvalues[1], 3)} · {fmt(result.explainedVariance[1] * 100, 1)} %</span>
              </div>
            </div>

            <section aria-labelledby="pca-method-heading" className="space-y-3">
              <h4 id="pca-method-heading" className="font-semibold">{en ? "From logarithms to eigenvectors" : "Od logaritmu k vlastním vektorům"}</h4>
              <p className="text-sm text-[var(--nm-muted)]">{en
                ? "Use Earth units for mass and radius. Take base-10 logarithms, then centre and scale each variable to unit variance within the selected rows. Neither axis dominates simply because it spans a wider range."
                : "Hmotnost a poloměr vyjádříme v jednotkách Země a vezmeme jejich dekadické logaritmy. V každém výběru odečteme průměr a každou veličinu přeškálujeme na jednotkový rozptyl. O směru tak nerozhodne jen větší rozsah jedné osy."}</p>
              <div className="space-y-2 rounded-xl border border-[var(--nm-glass-border)] p-3 sm:p-4">
                <MathFormula tex="x=\log_{10}(M/M_\oplus),\qquad y=\log_{10}(R/R_\oplus),\qquad z_j=(x_j-\bar{x}_j)/\sigma_j" display label={en ? "Log and standardized variables" : "Logaritmické a standardizované proměnné"} />
                <MathFormula tex="C=\frac{1}{N}Z^\mathsf{T}Z,\qquad C\mathbf{v}_k=\lambda_k\mathbf{v}_k,\qquad f_k=\frac{\lambda_k}{\sum_j\lambda_j}" display label={en ? "Covariance, eigenvector and variance share" : "Kovariance, vlastní vektor a podíl vysvětleného rozptylu"} />
              </div>
              <p className="text-sm">{en
                ? "PC1 points along the greatest spread. PC2 is perpendicular to it in standardized coordinates, not necessarily on the plotted log axes. The arrows show directions, not variance amounts."
                : "PC1 ukazuje směr největšího rozptylu. PC2 je k němu kolmá ve standardizovaných souřadnicích, ne nutně na logaritmických osách grafu. Šipky ukazují směr, ne velikost rozptylu."}</p>
              <p className="text-sm">{en
                ? "For these two standardized variables, the eigenvalues are 1 + |r| and 1 − |r|. They add up to 2, so the PC1 share is (1 + |r|) / 2. A high share and a strong correlation are not independent evidence."
                : "Pro tyto dvě standardizované veličiny jsou vlastní čísla 1 + |r| a 1 − |r|. Jejich součet je 2, takže podíl PC1 je (1 + |r|) / 2. Vysoký podíl PC1 a silná korelace nejsou dva nezávislé důkazy."}</p>
            </section>

            <aside className="rounded-xl border border-[var(--nm-glass-border)] p-4 text-sm">
              <h4 className="mb-1 font-semibold">{en ? "Reading the result" : "Jak výsledek číst"}</h4>
              <p className="text-[var(--nm-muted)]">{en
                ? "PCA describes this sample, not a physical law or a cause. The calculation does not account for measurement uncertainties or selection effects, including missed detections."
                : "PCA popisuje strukturu tohoto výběru, ne fyzikální zákon ani příčinu. Výpočet nezohledňuje nejistoty měření ani výběrové efekty včetně neúplnosti detekcí."}</p>
            </aside>
            <p className="text-xs text-[var(--nm-muted)]">
              {en ? "Local data file" : "Místní soubor s daty"}: <code>src/data/exo-mass-radius.json</code>
            </p>
          </>
        ) : (
          <p role="status" className="rounded-xl p-4 text-sm text-[var(--nm-muted)]">{en
            ? "PCA needs at least two valid rows with variation in both variables."
            : "PCA vyžaduje alespoň dva platné řádky s nenulovým rozptylem obou veličin."}</p>
        )}
      </div>
    </NeuModal>
  );
  return typeof document === "undefined" ? modal : createPortal(modal, document.body);
}
