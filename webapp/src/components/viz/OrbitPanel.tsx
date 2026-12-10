import { useMemo, useState } from "react";
import { elementsOf, sampleConic, speedAtRadius, type Elements2D, type Vec2 } from "@/lib/astro/kepler2d";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const MU_EARTH = 3.986004418e14;
const R_EARTH_KM = 6378.137;
const W = 640;
const H = 400;
const PAD = 40;

const formatNum = (language: string, v: number, digits = 1): string =>
  new Intl.NumberFormat(localeTagFor(language), { maximumFractionDigits: digits }).format(v);

interface Scene {
  path: string;
  scale: number;
  focus: Vec2;
  periapsis: Vec2;
  apoapsis: Vec2 | null;
  rings: { rPx: number; rKm: number; label: string }[];
  table: { nuDeg: number; rKm: number; vKmS: number }[];
  clipped: boolean;
}

function buildScene(el: Elements2D, rMax: number, language: string, tableRows = 12): Scene {
  const sampled = sampleConic(el, rMax, 361);
  const xs = sampled.map((p) => p.x);
  const ys = sampled.map((p) => p.y);
  const minX = Math.min(0, ...xs);
  const maxX = Math.max(0, ...xs);
  const minY = Math.min(0, ...ys);
  const maxY = Math.max(0, ...ys);
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);
  const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const map = (p: Vec2): Vec2 => ({ x: W / 2 + (p.x - cx) * scale, y: H / 2 - (p.y - cy) * scale });
  const path = sampled
    .map((p, i) => {
      const m = map(p);
      return `${i === 0 ? "M" : "L"}${m.x.toFixed(2)},${m.y.toFixed(2)}`;
    })
    .join(" ");
  const rings = [el.rp, el.ra]
    .filter((r) => Number.isFinite(r) && r > 0)
    .map((r) => ({ rPx: r * scale, rKm: r / 1000, label: `${formatNum(language, r / 1000, 0)}\u00A0km` }));
  const table = Array.from({ length: tableRows }, (_, i) => {
    const nu = -Math.PI + (2 * Math.PI * i) / tableRows;
    const rr = el.p / (1 + el.e * Math.cos(nu));
    return { nuDeg: (nu * 180) / Math.PI, rKm: rr / 1000, vKmS: speedAtRadius(el.mu, el.a, rr) / 1000 };
  }).filter((row) => row.rKm > 0 && Number.isFinite(row.rKm));
  return {
    path,
    scale,
    focus: map({ x: 0, y: 0 }),
    periapsis: map({ x: el.periapsisDir.x * el.rp, y: el.periapsisDir.y * el.rp }),
    apoapsis: Number.isFinite(el.ra) ? map({ x: -el.periapsisDir.x * el.ra, y: -el.periapsisDir.y * el.ra }) : null,
    rings,
    table,
    clipped: !Number.isFinite(el.ra) || el.ra > rMax,
  };
}

const KIND_LABEL: Record<Elements2D["kind"], string> = {
  circular: "kruhová",
  elliptical: "elipsa",
  parabolic: "parabola",
  hyperbolic: "hyperbola",
};

export default function OrbitPanel() {
  const { t } = useI18n();
  const language = useI18n((s) => s.language);
  const fmt = (v: number, digits = 1): string => formatNum(language, v, digits);
  const [r0Km, setR0Km] = useState(6778);
  const [vFactor, setVFactor] = useState(1.15);

  const el = useMemo(() => {
    const r0 = r0Km * 1000;
    const vc = Math.sqrt(MU_EARTH / r0);
    return elementsOf({ x: r0, y: 0 }, { x: 0, y: vFactor * vc }, MU_EARTH);
  }, [r0Km, vFactor]);

  const rMax = Math.max(el.rp * 8, el.r * 1.5);
  const scene = useMemo(() => buildScene(el, rMax, language), [el, rMax, language]);

  const periodText = el.periodS === null ? "—" : el.periodS >= 3600 ? `${fmt(el.periodS / 3600, 2)}\u00A0h` : `${fmt(el.periodS / 60)}\u00A0min`;

  const chips = [
    { label: "a", tex: el.a < 0 ? "|a|" : "a", value: !Number.isFinite(el.a) ? "∞" : el.a < 0 ? t("{km}\u00A0km (hyperbola)", { km: fmt(Math.abs(el.a) / 1000, 0) }) : `${fmt(Math.abs(el.a) / 1000, 0)}\u00A0km` },
    { label: "e", tex: "e", value: fmt(el.e, 3) },
    { label: "T", tex: "T", value: periodText },
    { label: "r_p", tex: "r_p", value: `${fmt(el.rp / 1000, 0)}\u00A0km` },
    { label: "r_a", tex: "r_a", value: Number.isFinite(el.ra) ? `${fmt(el.ra / 1000, 0)}\u00A0km` : "∞" },
    { label: "v", tex: "v", value: `${fmt(speedAtRadius(el.mu, el.a, el.r) / 1000, 3)}\u00A0km/s` },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-medium">
          <span className="flex items-center justify-between text-[var(--nm-muted)]">
            <span>{t("Počáteční vzdálenost r₀")}</span>
            <span className="font-semibold text-[var(--nm-text)]">{fmt(r0Km, 0)}&nbsp;km</span>
          </span>
          <input type="range" min={R_EARTH_KM + 200} max={50000} step={1} value={r0Km} onChange={(e) => setR0Km(Number(e.target.value))} className="w-full accent-[var(--nm-accent)]" aria-valuetext={t("{km} kilometrů", { km: fmt(r0Km, 0) })} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium">
          <span className="flex items-center justify-between text-[var(--nm-muted)]">
            <span>{t("Rychlost / kruhová")}</span>
            <span className="font-semibold text-[var(--nm-text)]">{fmt(vFactor, 2)}×</span>
          </span>
          <input type="range" min={0.4} max={1.6} step={0.01} value={vFactor} onChange={(e) => setVFactor(Number(e.target.value))} className="w-full accent-[var(--nm-accent)]" aria-valuetext={t("{factor} násobek kruhové rychlosti", { factor: fmt(vFactor, 2) })} />
        </label>
      </div>

      <figure className="m-0">
        <figcaption className="sr-only left-0 top-0">
          <p>{t("Vzorky dráhy ({kind}) kolem Země:", { kind: t(KIND_LABEL[el.kind]) })}</p>
          <ul>
            {scene.table.map((row) => (
              <li key={row.nuDeg}>{t("ν {nu}°: r {r}\u00A0km, v {v}\u00A0km/s", { nu: fmt(row.nuDeg, 0), r: fmt(row.rKm, 0), v: fmt(row.vKmS, 3) })}</li>
            ))}
          </ul>
        </figcaption>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("{kind}: e = {e}, {aPart}, {periodLabel} {period}; Země v ohnisku", { kind: t(KIND_LABEL[el.kind]), e: fmt(el.e, 2), aPart: el.a < 0 ? t("|a| = {km}\u00A0km (hyperbola)", { km: fmt(-el.a / 1000, 0) }) : t("a = {a}", { a: Number.isFinite(el.a) ? `${fmt(el.a / 1000, 0)}\u00A0km` : "∞" }), periodLabel: t("perioda"), period: periodText })} className="obs-chart-svg">
          {scene.rings.map((ring) => (
            <g key={ring.rKm}>
              <circle cx={scene.focus.x} cy={scene.focus.y} r={ring.rPx} fill="none" stroke="var(--nm-glass-border)" strokeDasharray="3 5" />
              <text x={scene.focus.x + ring.rPx + 4} y={scene.focus.y} fontSize={10} fill="var(--nm-muted)">{ring.label}</text>
            </g>
          ))}
          <path d={scene.path} fill="none" stroke="var(--nm-accent)" strokeWidth={2} />
          <circle cx={scene.focus.x} cy={scene.focus.y} r={8} fill="var(--nm-accent)" />
          <circle cx={scene.periapsis.x} cy={scene.periapsis.y} r={4} fill="var(--nm-green)" />
          {scene.apoapsis && <circle cx={scene.apoapsis.x} cy={scene.apoapsis.y} r={4} fill="var(--nm-orange)" />}
        </svg>
        <div className="obs-chart-axis">
          <span>r_p {chips[3].value}</span>
          <span>{t(KIND_LABEL[el.kind])}</span>
          <span>r_a {chips[4].value}</span>
        </div>
      </figure>

      <div className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <span key={chip.label} className="nm-pill mono px-3 py-1 text-xs text-[var(--nm-text)]">
            <MathFormula tex={chip.tex} /> = {chip.value}
          </span>
        ))}
      </div>

      <details className="obs-details">
        <summary>{t("Tabulka vzorků dráhy")}</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka vzorků dráhy")}>
          <table className="obs-table">
            <caption>{t("Analytická dráha: {kind}, μ = {mu}\u00A0m³/s²", { kind: t(KIND_LABEL[el.kind]), mu: MU_EARTH.toExponential(3) })}</caption>
            <thead>
              <tr><th scope="col">ν [°]</th><th scope="col">r [km]</th><th scope="col">v [km/s]</th></tr>
            </thead>
            <tbody>
              {scene.table.map((row) => (
                <tr key={row.nuDeg}><th scope="row">{fmt(row.nuDeg, 0)}</th><td>{fmt(row.rKm, 0)}</td><td>{fmt(row.vKmS, 3)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="obs-caption">
        {scene.clipped
          ? t("Otevřená dráha / dráha přesahuje zobrazený rozsah — křivka je oříznutá, ne zkreslená.")
          : t("Uzavřená dráha vykreslena celá; měřítko je ve všech směrech stejné.")}
        {" "}{t("Zelený bod = periapsis, oranžový = apoapsis, modrý = Země v ohnisku.")}
      </p>
    </div>
  );
}
