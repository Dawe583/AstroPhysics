import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import data from "@/data/exo-mass-radius.json";
import { MathFormula } from "@/components/ui/MathFormula";
import { springTap } from "@/lib/motion";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const planets = (data.planets as unknown as [string, number, number, string][]).map((p) => ({
  name: p[0],
  mass: p[1],
  radius: p[2],
  method: p[3],
}));

const METHOD_TONE: Record<string, string> = {
  Transit: "var(--nm-accent)",
  "Radial Velocity": "var(--nm-green)",
  Microlensing: "var(--nm-orange)",
  Imaging: "var(--nm-violet)",
};

const methodTone = (m: string): string => METHOD_TONE[m] ?? "var(--nm-muted)";

// Relative positions let circles keep their physical pixel radius on both short and tall screens.
const xMin = Math.log10(0.3);
const xMax = Math.log10(30);
const yMin = Math.log10(0.01);
const yMax = Math.log10(10000);
const px = (radius: number) => (Math.log10(radius) - xMin) / (xMax - xMin);
const py = (mass: number) => (yMax - Math.log10(mass)) / (yMax - yMin);
const xTicks = [0.3, 1, 10, 30];
const yTicks = [0.01, 0.1, 1, 10, 100, 1000, 10000];
const pctOf = (position: number) => `${100 * position}%`;

type Sample = (typeof planets)[number] & { x: number; y: number };

function MassReader({ points }: { points: Sample[] }) {
  const { t, language } = useI18n();
  const en = language === "en";
  const fmt = new Intl.NumberFormat(localeTagFor(language), { maximumFractionDigits: 8, useGrouping: false }).format;
  const [index, setIndex] = useState(0);
  const selected = points[index];
  const radius = fmt(selected.radius);
  const mass = fmt(selected.mass);
  const pointLabel = en ? "Plotted point" : "Bod diagramu";
  const measurements = en ? `radius ${radius} Earth radii, mass ${mass} Earth masses`
    : `poloměr ${radius} poloměrů Země, hmotnost ${mass} hmotností Země`;
  const readout = `${index + 1} / ${points.length}, ${selected.name}, ${measurements}, ${selected.method}`;

  // Keep the dots static as the reader moves; coincident points are reachable by index.
  const marks = useMemo(() => points.map(p => (
    <circle key={p.name} cx={pctOf(p.x)} cy={pctOf(p.y)}
      r={p.method === "Transit" ? 1.65 : 2.25}
      fill={p.method === "Transit" ? methodTone(p.method) : "none"}
      stroke={p.method === "Transit" ? "none" : methodTone(p.method)} strokeWidth={1.3}
      opacity={p.method === "Transit" ? .65 : .9} />
  )), [points]);

  return (
    <figure className="mass-reading">
      <figcaption className="obs-caption">{t("Vodorovná osa: poloměr v jednotkách Země; svislá osa: hmotnost v jednotkách Země. Obě osy jsou logaritmické.")} <MathFormula tex={String.raw`R/R_\oplus,\quad M/M_\oplus`} label={t("Poloměr a hmotnost v jednotkách Země")} /></figcaption>
      <div className="mass-plot">
        <svg role="img" aria-label={t("Diagram hmotnost–poloměr: hmotnost v jednotkách Země proti poloměru v jednotkách Země v logaritmickém měřítku, obarveno podle metody objevu; plné body = tranzitní planety, prázdné kroužky = ostatní metody (mimo tranzitní skupinu)")}
          onPointerUp={event => {
            if (event.button !== 0 || !event.isPrimary) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            let nearest = 0;
            let distance = Infinity;
            // Minimize screen distance, not absolute differences in log-scaled physical units.
            points.forEach((p, i) => {
              const d = (x - p.x * rect.width) ** 2 + (y - p.y * rect.height) ** 2;
              if (d < distance) { distance = d; nearest = i; }
            });
            setIndex(nearest);
          }}>
          {xTicks.map(tick => <line key={"x" + tick} x1={pctOf(px(tick))} x2={pctOf(px(tick))} y1="0%" y2="100%" />)}
          {yTicks.map(tick => <line key={"y" + tick} x1="0%" x2="100%" y1={pctOf(py(tick))} y2={pctOf(py(tick))} />)}
          {marks}
        </svg>
        <div className="mass-axis" aria-hidden="true">
          {yTicks.map(tick => <span className="mass-y" key={"y" + tick} style={{ top: pctOf(py(tick)) }}>{fmt(tick)}</span>)}
          {xTicks.map(tick => <span className="mass-x" key={"x" + tick} style={{ left: pctOf(px(tick)) }}>{fmt(tick)}</span>)}
          <i style={{ left: pctOf(selected.x), top: pctOf(selected.y) }} />
        </div>
      </div>
      <div className="mass-position">
        <label htmlFor="mass-index">{pointLabel}</label><span>{index + 1} / {points.length}</span>
      </div>
      <input id="mass-index" type="range" min={1} max={points.length} step={1} value={index + 1}
        aria-valuetext={readout} aria-describedby="mass-provenance"
        onChange={event => setIndex(event.currentTarget.valueAsNumber - 1)} />
      <div className="mass-record">
        <div><strong>{selected.name}</strong><span lang="en">{selected.method}</span></div>
        <div><span>{radius} R⊕</span><span>{mass} M⊕</span></div>
      </div>
      <p className="record-note">{en
        ? "Tap to inspect the nearest dot. The slider follows the plotted records in file order, including overlapping points. Solid dots mark transit discoveries; open circles mark other methods."
        : "Klepnutím vybereš nejbližší bod. Posuvník prochází vykreslené záznamy v pořadí souboru včetně překryvů. Plné body značí objevy tranzitem, kroužky jiné metody."}</p>
      <p className="record-note mt-3" id="mass-provenance">
        <strong>{en ? "A dot does not guarantee two independent measurements." : "Jeden bod nemusí znamenat dvě nezávislá měření."}</strong>{" "}
        {en
          ? "PSCompPars can use a mass–radius relation to estimate a missing mass from radius or vice versa. This snapshot does not identify those estimates for individual planets."
          : "V tabulce PSCompPars může archiv pomocí vztahu mezi hmotností a poloměrem odhadnout chybějící hodnotu z té známé. Tento výřez takové odhady u jednotlivých planet neoznačuje."}
      </p>
      <a className="obs-link mt-2" href="https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html" hrefLang="en" rel="noreferrer">
        {en ? "How NASA fills gaps in PSCompPars" : "Jak NASA doplňuje údaje do PSCompPars"}
      </a>
    </figure>
  );
}

const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const n = s.length;
  if (!n) return NaN;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};

export default function MassRadiusPanel() {
  const { t } = useI18n();
  const language = useI18n((s) => s.language);
  const reduce = useReducedMotion();
  const fmtNum = (v: number, d = 2): string =>
    new Intl.NumberFormat(localeTagFor(language), { maximumFractionDigits: d }).format(v);
  const [showAll, setShowAll] = useState(false);

  const { plotted, counts, step, inRangeCount, outCount, transit, medR, medM, tableRows } = useMemo(() => {
    const step = Math.max(1, Math.ceil(planets.length / 1200));
    const inRange = planets.filter((p) => p.radius >= 0.3 && p.radius <= 30 && p.mass >= 0.01 && p.mass <= 10000);
    const plot = inRange
      .filter((_, i) => i % step === 0)
      .map((p) => ({ ...p, x: px(p.radius), y: py(p.mass) }));
    const counts: Record<string, number> = {};
    for (const p of plot) counts[p.method] = (counts[p.method] ?? 0) + 1;
    const transit = planets.filter((p) => p.method === "Transit");
    const medR = median(transit.map((p) => p.radius));
    const medM = median(transit.map((p) => p.mass));
    const tableRows = [...planets].sort((a, b) => a.mass - b.mass).filter((_, i) => i % 500 === 0);
    return { plotted: plot, counts, step, inRangeCount: inRange.length, outCount: planets.length - inRange.length, transit, medR, medM, tableRows };
  }, []);

  const pct = Math.round((transit.length / planets.length) * 100);
  const nonTransit = planets.length - transit.length;

  return (
    <section className="obs-panel mass-register">
      <h2 className="obs-h2">{t("Diagram hmotnost–poloměr")}</h2>
      <MassReader points={plotted} />
      <div className="mass-legend" lang="en">
        {Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .map(([m, n]) => (
            <span key={m} className="mass-method">
              <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: m === "Transit" ? methodTone(m) : "transparent", display: "inline-block", ...(m === "Transit" ? {} : { border: `1.5px solid ${methodTone(m)}`, boxSizing: "border-box" as const }) }} />
              {m}: {n}
            </span>
          ))}
      </div>
      <p className="obs-caption">
        {t("{nPlotted} planet se záznamem hmotnosti i poloměru ze snapshotu PSCompPars ({nTotal} celkem ve zdroji). Metoda objevu je tranzit u {nTransit} planet ({pct}\u00A0%); u ostatních ({nonTransit}) soubor neurčuje původ hodnot poloměru. Metoda objevu sama neříká, jak byla jednotlivá hodnota určena. Graf ukazuje vztah katalogové hmotnosti a poloměru, nikoli náhodný ani reprezentativní vzorek všech exoplanet. Po výběru rozsahu os zobrazuje {shown} z {inRange} planet: každý {step}. záznam v pořadí zdrojového souboru; krok je vypočten z celkového počtu {total} záznamů, {out} leží mimo rozsah os. Mediány ze všech tranzitních záznamů v souboru, včetně těch mimo rozsah grafu: poloměr {medR} poloměrů Země, hmotnost {medM} hmotností Země (u sudého počtu průměr dvou prostředních hodnot).", { nPlotted: String(data.n_plotted), nTotal: String(data.n_total), nTransit: String(transit.length), pct: String(pct), nonTransit: String(nonTransit), shown: String(plotted.length), inRange: String(inRangeCount), step: String(step), total: String(planets.length), out: String(outCount), medR: fmtNum(medR), medM: fmtNum(medM) })}
      </p>
      <details className="obs-details" open={showAll} onToggle={(e) => setShowAll((e.target as HTMLDetailsElement).open)}>
        <motion.summary whileTap={reduce ? undefined : { scale: 0.985 }} transition={springTap}>{t("Vybrané řádky (textová alternativa)")}</motion.summary>
        <motion.div key={showAll ? "open" : "closed"} initial={reduce ? false : { y: -4 }} animate={{ y: 0 }} transition={springTap}>
          <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Vybrané řádky (textová alternativa)")}>
            <table className="obs-table">
              <caption>{t("Každý 500. záznam seřazený podle hmotnosti; plná data v aplikaci")}</caption>
              <thead>
                <tr><th scope="col">{t("Planeta")}</th><th scope="col">M [M⊕]</th><th scope="col">R [R⊕]</th><th scope="col">{t("Metoda")}</th></tr>
              </thead>
              <tbody>
                {tableRows.map((p) => (
                  <tr key={p.name}>
                    <th scope="row">{p.name}</th>
                    <td>{fmtNum(p.mass, 8)}</td>
                    <td>{fmtNum(p.radius, 8)}</td>
                    <td>{p.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </details>
      <p className="obs-source"><span lang="en">{data.source}</span> · {t("SHA-256 zdroje: {sha}", { sha: String(data.sha256) })}</p>
    </section>
  );
}
