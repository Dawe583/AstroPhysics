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

const W = 720;
const H = 360;
const PAD = 48;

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

  const { plotted, counts, xMin, xMax, yMin, yMax, step, inRangeCount, outCount, transit, medR, medM, tableRows } = useMemo(() => {
    const xs = planets.map((p) => p.radius);
    const xMin = Math.log10(0.3);
    const xMax = Math.log10(30);
    const yMin = Math.log10(0.01);
    const yMax = Math.log10(10000);
    const px = (r: number) => PAD + ((Math.log10(r) - xMin) / (xMax - xMin)) * (W - 2 * PAD);
    const py = (m: number) => H - PAD - ((Math.log10(m) - yMin) / (yMax - yMin)) * (H - 2 * PAD);
    const step = Math.max(1, Math.ceil(xs.length / 1200));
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
    return { plotted: plot, counts, xMin, xMax, yMin, yMax, step, inRangeCount: inRange.length, outCount: planets.length - inRange.length, transit, medR, medM, tableRows };
  }, []);

  const px = (r: number) => PAD + ((Math.log10(r) - xMin) / (xMax - xMin)) * (W - 2 * PAD);
  const py = (m: number) => H - PAD - ((Math.log10(m) - yMin) / (yMax - yMin)) * (H - 2 * PAD);
  const decadeTicks = (lo: number, hi: number) => {
    const out: number[] = [];
    for (let e = Math.ceil(lo); e <= Math.floor(hi); e += 1) out.push(Math.pow(10, e));
    return out;
  };

  const [rX, rY] = [decadeTicks(xMin, xMax), decadeTicks(yMin, yMax)];
  const pct = Math.round((transit.length / planets.length) * 100);
  const nonTransit = planets.length - transit.length;

  return (
    <div className="obs-panel" style={{ padding: 16 }}>
      <h2 className="obs-h2">{t("Diagram hmotnost–poloměr")}</h2>
      <p className="obs-caption" style={{ marginTop: 0 }}>
        {t("{nPlotted} planet se záznamem hmotnosti i poloměru ze snapshotu PSCompPars ({nTotal} celkem ve zdroji). Metoda objevu je tranzit u {nTransit} planet ({pct}\u00A0%); u ostatních ({nonTransit}) soubor neurčuje původ hodnot poloměru. Metoda objevu sama neříká, jak byla jednotlivá hodnota určena. Graf ukazuje vztah katalogové hmotnosti a poloměru, nikoli náhodný ani reprezentativní vzorek všech exoplanet. Po výběru rozsahu os zobrazuje {shown} z {inRange} planet: každý {step}. záznam v pořadí zdrojového souboru; krok je vypočten z celkového počtu {total} záznamů, {out} leží mimo rozsah os. Mediány ze všech tranzitních záznamů v souboru, včetně těch mimo rozsah grafu: poloměr {medR} poloměrů Země, hmotnost {medM} hmotností Země (u sudého počtu průměr dvou prostředních hodnot).", { nPlotted: String(data.n_plotted), nTotal: String(data.n_total), nTransit: String(transit.length), pct: String(pct), nonTransit: String(nonTransit), shown: String(plotted.length), inRange: String(inRangeCount), step: String(step), total: String(planets.length), out: String(outCount), medR: fmtNum(medR), medM: fmtNum(medM) })}
      </p>
      <figure className="m-0">
        <figcaption className="obs-caption">{t("Vodorovná osa: poloměr v jednotkách Země; svislá osa: hmotnost v jednotkách Země. Obě osy jsou logaritmické.")} <MathFormula tex={String.raw`R/R_\oplus,\quad M/M_\oplus`} label={t("Poloměr a hmotnost v jednotkách Země")} /></figcaption>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={t("Diagram hmotnost–poloměr: hmotnost v jednotkách Země proti poloměru v jednotkách Země v logaritmickém měřítku, obarveno podle metody objevu; plné body = tranzitní planety, prázdné kroužky = ostatní metody (mimo tranzitní skupinu)")}
          className="obs-chart-svg"
        >
          {rX.map((t) => (
            <g key={`x${t}`}>
              <line x1={px(t)} y1={PAD} x2={px(t)} y2={H - PAD} stroke="var(--nm-glass-border)" strokeDasharray="2 4" />
              <text x={px(t)} y={H - PAD + 16} textAnchor="middle" fontSize={10} fill="var(--nm-muted)">{t}</text>
            </g>
          ))}
          {rY.map((t) => (
            <g key={`y${t}`}>
              <line x1={PAD} y1={py(t)} x2={W - PAD} y2={py(t)} stroke="var(--nm-glass-border)" strokeDasharray="2 4" />
              <text x={PAD - 6} y={py(t) + 3} textAnchor="end" fontSize={10} fill="var(--nm-muted)">{t}</text>
            </g>
          ))}
          {plotted.map((p) =>
            p.method === "Transit" ? (
              <circle key={`${p.name}-${p.radius}-${p.mass}`} cx={p.x} cy={p.y} r={1.6} fill={methodTone(p.method)} opacity={0.55} />
            ) : (
              <circle key={`${p.name}-${p.radius}-${p.mass}`} cx={p.x} cy={p.y} r={2.1} fill="none" stroke={methodTone(p.method)} strokeWidth={1.3} opacity={0.9} />
            ),
          )}
          <text x={W / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--nm-muted)">{t("poloměr v jednotkách Země (log)")}</text>
          <text x={14} y={H / 2} textAnchor="middle" fontSize={11} fill="var(--nm-muted)" transform={`rotate(-90 14 ${H / 2})`}>{t("hmotnost v jednotkách Země (log)")}</text>
        </svg>
      </figure>
      <div className="flex flex-wrap gap-3" style={{ marginTop: 8 }}>
        {Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([m, n]) => (
            <span key={m} className="flex items-center gap-1.5 text-xs text-[var(--nm-muted)]">
              <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: m === "Transit" ? methodTone(m) : "transparent", display: "inline-block", ...(m === "Transit" ? {} : { border: `1.5px solid ${methodTone(m)}`, boxSizing: "border-box" as const }) }} />
              {m}: {n}
            </span>
          ))}
      </div>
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
                    <td>{fmtNum(p.mass, 3)}</td>
                    <td>{fmtNum(p.radius, 3)}</td>
                    <td>{p.method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </details>
      <p className="obs-source">{t("SHA-256 zdroje: {sha}", { sha: String(data.sha256) })}</p>
    </div>
  );
}
