import { useId, useMemo, useState } from "react";
import { elementsOf, sampleConic, speedAtRadius, type Elements2D, type Vec2 } from "@/lib/astro/kepler2d";
import { EtchedRange } from "@/components/ui/EtchedRange";
import "@/styles/orbit-desk.css";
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
  rings: number[];
  table: { nuDeg: number; rKm: number; vKmS: number }[];
  clipped: boolean;
}

function buildScene(el: Elements2D, rMax: number, tableRows = 12): Scene {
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
  const rings = (el.kind === "circular" ? [el.rp] : [el.rp, el.ra])
    .filter(r => Number.isFinite(r) && r > 0 && r <= rMax)
    .map(r => r * scale);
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
  const { t, language } = useI18n();
  const en = language === "en";
  const id = useId();
  const fmt = (v: number, digits = 1): string => formatNum(language, v, digits);
  const [r0Km, setR0Km] = useState(6778);
  const [vFactor, setVFactor] = useState(1.15);

  const el = useMemo(() => {
    const r0 = r0Km * 1000;
    const vc = Math.sqrt(MU_EARTH / r0);
    return elementsOf({ x: r0, y: 0 }, { x: 0, y: vFactor * vc }, MU_EARTH);
  }, [r0Km, vFactor]);

  const rMax = Math.max(el.rp * 8, el.r * 1.5);
  const scene = useMemo(() => buildScene(el, rMax), [el, rMax]);

  const periodText = el.periodS === null ? "—" : el.periodS >= 3600 ? `${fmt(el.periodS / 3600, 2)}\u00A0h` : `${fmt(el.periodS / 60)}\u00A0min`;

  const chips = [
    { label: "a", tex: el.a < 0 ? "|a|" : "a", value: !Number.isFinite(el.a) ? "∞" : el.a < 0 ? t("{km}\u00A0km (hyperbola)", { km: fmt(Math.abs(el.a) / 1000, 0) }) : `${fmt(Math.abs(el.a) / 1000, 0)}\u00A0km` },
    { label: "e", tex: "e", value: fmt(el.e, 3) },
    { label: "T", tex: "T", value: periodText },
    { label: "r_p", tex: "r_p", value: `${fmt(el.rp / 1000, 0)}\u00A0km` },
    { label: "r_a", tex: "r_a", value: Number.isFinite(el.ra) ? `${fmt(el.ra / 1000, 0)}\u00A0km` : "∞" },
    { label: "v", tex: "v", value: `${fmt(speedAtRadius(el.mu, el.a, el.r) / 1000, 3)}\u00A0km/s` },
  ];

  const circular = el.kind === "circular";
  const belowSurface = el.rp / 1000 < R_EARTH_KM;
  // Choose a 1, 2 or 5 × 10ⁿ km reference length, at most a quarter of the plot.
  const targetKm = W / (4 * scene.scale * 1000);
  const unitKm = 10 ** Math.floor(Math.log10(targetKm));
  const scaleKm = (targetKm >= 5 * unitKm ? 5 : targetKm >= 2 * unitKm ? 2 : 1) * unitKm;

  return (
    <section className="orbit-desk" aria-labelledby={id + "-title"}>
      <header>
        <div>
          <span className="atlas-kicker"><span className="atlas-index">01</span>{en ? "Analytical model" : "Analytický model"}</span>
          <h2 id={id + "-title"}>{en ? "Orbit around Earth" : "Dráha kolem Země"}</h2>
        </div>
        <strong className="orbit-kind" aria-live="polite">{t(KIND_LABEL[el.kind])}</strong>
      </header>

      <div className="orbit-console">
        <figure>
            <figcaption className="sr-only left-0 top-0">
              <p>{t("Vzorky dráhy ({kind}) kolem Země:", { kind: t(KIND_LABEL[el.kind]) })}</p>
              <ul>
                {scene.table.map((row) => (
                  <li key={row.nuDeg}>{t("ν {nu}°: r {r}\u00A0km, v {v}\u00A0km/s", { nu: fmt(row.nuDeg, 0), r: fmt(row.rKm, 0), v: fmt(row.vKmS, 3) })}</li>
                ))}
              </ul>
            </figcaption>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("{kind}: e = {e}, {aPart}, {periodLabel} {period}; Země v ohnisku", { kind: t(KIND_LABEL[el.kind]), e: fmt(el.e, 2), aPart: el.a < 0 ? t("|a| = {km}\u00A0km (hyperbola)", { km: fmt(-el.a / 1000, 0) }) : t("a = {a}", { a: Number.isFinite(el.a) ? `${fmt(el.a / 1000, 0)}\u00A0km` : "∞" }), periodLabel: t("perioda"), period: periodText })} className="orbit-board">
            <defs>
              <pattern id={id + "-grid"} patternUnits="userSpaceOnUse" width="40" height="40">
                <path d="M40 0H0V40" fill="none" stroke="#293e50" strokeWidth="1.25" />
              </pattern>
              <radialGradient id={id + "-earth"} cx=".35" cy=".35" r=".65">
                <stop stopColor="#d9f6ff" />
                <stop offset=".55" stopColor="#58b9f1" />
                <stop offset=".96" stopColor="#205b9f" />
                <stop offset="1" stopColor="#acebff" />
              </radialGradient>
            </defs>
            <rect width={W} height={H} fill={"url(#" + id + "-grid)"} />
            <g stroke="#668097" strokeDasharray="2 6" fill="none">
              <path d={`M0 ${scene.focus.y}h${W}M${scene.focus.x} 0v${H}`} />
              {scene.rings.map(r => <circle key={r} cx={scene.focus.x} cy={scene.focus.y} r={r} strokeDasharray="5 6" />)}
            </g>
            <g fill="none" strokeLinecap="round">
              <path d={scene.path + (scene.clipped ? "" : "Z")} stroke="#f4c18a" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              <path d={`M${scene.focus.x} ${scene.focus.y}h${r0Km * 1000 * scene.scale}`} stroke="#9ab4c8" strokeDasharray="4 5" />
            </g>
            <circle cx={scene.focus.x} cy={scene.focus.y} r={11} fill={"url(#" + id + "-earth)"} />
            {!circular && <circle cx={scene.periapsis.x} cy={scene.periapsis.y} r="7" stroke="#12212d" strokeWidth="2" fill="#6fe0b0" />}
            {!scene.clipped && !circular && scene.apoapsis && (
              <path d="M0 -9 9 0 0 9 -9 0Z" fill="#ff9a61" stroke="#12212d" strokeWidth="2"
                transform={`translate(${scene.apoapsis.x} ${scene.apoapsis.y})`} />
            )}
          </svg>
          <div className="orbit-scale" aria-hidden="true">
            <span style={{ width: (100 * scaleKm * 1000 * scene.scale / W) + "%" }} />
            {fmt(scaleKm, 0)} km
          </div>
          <div className="orbit-key">
            <span>{en ? "Earth · symbol" : "Země · značka"}</span>
            {!circular && <span>{en ? "Periapsis" : "Periapsida"}</span>}
            {!circular && !scene.clipped && <span>{en ? "Apoapsis" : "Apoapsida"}</span>}
          </div>
        </figure>

        <div className="orbit-controls">
          <label>
            <span>{t("Počáteční vzdálenost r₀")}</span>
            <b>{fmt(r0Km, 0)}&nbsp;km</b>
            <EtchedRange min={Math.ceil(R_EARTH_KM + 200)} max={50000} step={1} value={r0Km}
              onChange={(e) => setR0Km(e.currentTarget.valueAsNumber)}
              aria-valuetext={t("{km} kilometrů", { km: fmt(r0Km, 0) })} />
          </label>
          <label>
            <span>{t("Rychlost / kruhová")}</span>
            <b>{fmt(vFactor, 2)}×</b>
            <EtchedRange min={0.4} max={1.6} step={0.01} value={vFactor}
              onChange={(e) => setVFactor(e.currentTarget.valueAsNumber)}
              aria-valuetext={t("{factor} násobek kruhové rychlosti", { factor: fmt(vFactor, 2) })} />
          </label>
          <div className="orbit-presets">
            <button type="button" className="atlas-action" onClick={() => setVFactor(1)}>
              {en ? "Circular orbit" : "Kruhová dráha"}
            </button>
            <button type="button" className="atlas-action" onClick={() => { setVFactor(1.15); setR0Km(6778); }}>
              {en ? "Reset" : "Obnovit"}
            </button>
          </div>
          <p>
            {en ? "Tangential launch. Distance is measured from Earth's centre; the Earth marker is not to scale."
              : "Start v tečném směru. Vzdálenost měříme od středu Země, její značka není v měřítku."}
          </p>
        </div>
      </div>
      {belowSurface && (
        <p className="orbit-warning" role="status">{en
          ? "The pericentre lies below Earth's surface. This is a mathematical trajectory, not a viable satellite orbit."
          : "Pericentrum leží pod povrchem Země. Jde o matematickou křivku, ne o možnou dráhu družice."}</p>
      )}
      <dl className="orbit-values">
        {chips.map(chip => (
          <div key={chip.label}>
            <dt><MathFormula tex={chip.tex} /></dt>
            <dd>{chip.value}</dd>
          </div>
        ))}
      </dl>
      <p className="obs-caption">
        {scene.clipped
          ? t("Otevřená dráha / dráha přesahuje zobrazený rozsah — křivka je oříznutá, ne zkreslená.")
          : t("Uzavřená dráha vykreslena celá; měřítko je ve všech směrech stejné.")}
      </p>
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
    </section>
  );
}
