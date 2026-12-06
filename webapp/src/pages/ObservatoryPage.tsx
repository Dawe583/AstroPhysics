import { useMemo } from "react";
import { Link } from "react-router-dom";
import fold from "@/data/trappist1-b-fold.json";
import { NeuCard, SectionHeader } from "@/components/ui";

type Provenance = "quoted" | "derived" | "cross-check" | "numeric";

interface ObsKpiProps {
  label: string;
  value: string;
  unit?: string;
  provenance: Provenance;
  note?: string;
}

function ObsBadge({ kind }: { kind: Provenance }) {
  return <span className={`obs-badge obs-badge--${kind}`}>{kind}</span>;
}

function ObsKpi({ label, value, unit, provenance, note }: ObsKpiProps) {
  return (
    <div className="obs-kpi">
      <div className="obs-kpi-label">{label}</div>
      <div className="obs-kpi-value">
        {value}
        {unit && <span className="obs-kpi-unit">{unit}</span>}
      </div>
      <div className="obs-kpi-foot">
        <ObsBadge kind={provenance} />
        {note && <span className="obs-kpi-note">{note}</span>}
      </div>
    </div>
  );
}

const W = 720;
const H = 240;

function EpochScanChart() {
  const { path, baseline, bestX, bestY, tableRows } = useMemo(() => {
    const offsets = fold.epoch_scan.offsets_min as number[];
    const depths = fold.epoch_scan.depths_pct as number[];
    const lo = Math.min(...depths);
    const hi = Math.max(...depths);
    const pad = (hi - lo) * 0.12 || 1;
    const min = lo - pad;
    const max = hi + pad;
    const xMin = Math.min(...offsets);
    const xMax = Math.max(...offsets);
    const px = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
    const py = (y: number) => H - ((y - min) / (max - min)) * H;
    const step = Math.max(1, Math.ceil(offsets.length / 240));
    const selected = offsets.map((x, i) => ({ x, y: depths[i] })).filter((_, i) => i % step === 0);
    const d = selected.map((p, i) => `${i === 0 ? "M" : "L"}${px(p.x).toFixed(2)},${py(p.y).toFixed(2)}`).join(" ");
    const best = fold.epoch_scan.best;
    return {
      path: d,
      baseline: py(fold.conclusion.published_depth_pct),
      bestX: px(best.offset_min),
      bestY: py(-best.depth_pct),
      tableRows: [best, ...selected.filter((_, i) => i % 24 === 0)].slice(0, 12),
    };
  }, []);

  const best = fold.epoch_scan.best;

  return (
    <div className="obs-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Epocha sken reálné TESS fotometrie TRAPPIST-1 b: hloubka tranzitu v procentech proti posunu epochy v minutách" className="obs-chart-svg">
        <line x1={0} y1={baseline} x2={W} y2={baseline} className="obs-chart-ref" />
        <text x={8} y={Math.max(16, baseline - 10)} className="obs-chart-label">
          publikovaná hloubka {fold.conclusion.published_depth_pct} %
        </text>
        <path d={path} className="obs-chart-line" />
        <circle cx={bestX} cy={bestY} r={5} className="obs-chart-peak" />
      </svg>
      <div className="obs-chart-axis">
        <span>−{Math.round(fold.epoch_scan.span_min / 2)} min</span>
        <span>0 min (katalogová efemerida)</span>
        <span>+{Math.round(fold.epoch_scan.span_min / 2)} min</span>
      </div>
      <table className="obs-table sr-only">
        <caption>Vzorky epocha skenu — celkem {fold.epoch_scan.n_trials} trialů po {fold.epoch_scan.step_min} min</caption>
        <thead>
          <tr><th scope="col">Posun (min)</th><th scope="col">Hloubka (%)</th></tr>
        </thead>
        <tbody>
          {tableRows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{(r as { offset_min: number }).offset_min}</th>
              <td>{(r as { depth_pct: number }).depth_pct}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <details className="obs-details">
        <summary>Tabulka hodnot (textová alternativa)</summary>
        <table className="obs-table" aria-hidden="true">
          <thead><tr><th scope="col">Posun (min)</th><th scope="col">Hloubka (%)</th></tr></thead>
          <tbody>
            {tableRows.map((r, i) => (
              <tr key={i}><td>{(r as { offset_min: number }).offset_min}</td><td>{(r as { depth_pct: number }).depth_pct}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
      <p className="obs-caption">
        Nejlepší řešení: <b>{best.offset_min} min</b>, hloubka <b>{Math.abs(best.depth_pct).toFixed(6)} ± {best.depth_err_pct.toFixed(6)} %</b>.
        Sken prohledal celou periodu; katalogový čas tranzitu není výchozím předpokladem.
      </p>
    </div>
  );
}

export default function ObservatoryPage() {
  const c = fold.conclusion;
  return (
    <div className="obs-page">
      <SectionHeader
        eyebrow="REÁLNÁ FOTOMETRIE · TESS SEKTOR 70"
        title="TRAPPIST-1 b"
        sub="Vybraný systém · reálný produkt MAST, ne syntetická křivka"
      />

      <div className="obs-verdict" role="status">
        <div className="obs-verdict-title">Na katalogové efemeridě tranzit nenalezen.</div>
        <p>
          Naivní fold dává {fold.archive_fold.depth_pct > 0 ? "+" : ""}{fold.archive_fold.depth_pct.toFixed(6)} ± {fold.archive_fold.depth_err_pct.toFixed(6)} %
          při významnosti {fold.archive_fold.snr.toFixed(3)} σ — to není měření planety, ale umístění okna foldování.
          Až sken celé periody nachází kandidáta o {c.phase_offset_min} min později.
        </p>
        <div className="obs-verdict-badges">
          <ObsBadge kind="cross-check" /> <span>zdroj: {fold.source}</span>
        </div>
      </div>

      <div className="obs-kpi-grid">
        <ObsKpi label="Publikovaná hloubka" value={c.published_depth_pct.toFixed(4)} unit="%" provenance="quoted" note="NASA Exoplanet Archive" />
        <ObsKpi label="Rekonstruovaná hloubka" value={c.recovered_depth_pct.toFixed(6)} unit="%" provenance="derived" note={`± ${c.recovered_depth_err_pct.toFixed(6)}`} />
        <ObsKpi label="Významnost" value={c.significance_after_trials.toFixed(3)} unit="σ" provenance="derived" note="po 1088 trialech" />
        <ObsKpi label="Posun epochy" value={`+${c.phase_offset_min.toFixed(1)}`} unit="min" provenance="derived" note={`${c.phase_offset_in_cycles} cyklu`} />
        <ObsKpi label="Korelovaný šum" value={c.correlated_noise_factor_at_transit_scale.toFixed(3)} unit="×" provenance="derived" note="v měřítku tranzitu" />
        <ObsKpi label="Rozdíl vůči publikované" value={`+${c.difference_sigma.toFixed(3)}`} unit="σ" provenance="derived" note="není shoda v čistém šumu" />
      </div>

      <NeuCard className="obs-panel">
        <h2 className="obs-h2">Epocha sken</h2>
        <EpochScanChart />
      </NeuCard>

      <div className="obs-columns">
        <NeuCard className="obs-panel">
          <h2 className="obs-h2">Co víme</h2>
          <ul className="obs-list">
            <li>Perioda {fold.ephemeris.period_d} d, T0 {fold.ephemeris.t0_bjd} BJD — <ObsBadge kind="quoted" /></li>
            <li>Délka tranzitu {fold.ephemeris.duration_h} h (= {(fold.ephemeris.duration_h * 60).toFixed(1)} min) — <ObsBadge kind="quoted" /></li>
            <li>Geometrická hloubka (1.116 / 13.003 R⊕)² = 7367.4 ppm vs katalog 7378 ppm (rozdíl 0.144 %) — <ObsBadge kind="derived" /> <ObsBadge kind="cross-check" /></li>
            <li>{fold.quality.n_usable} použitelných kadencí z {fold.quality.n_cadences} — <ObsBadge kind="derived" /></li>
            <li>BLS nezávisle nachází periodu {fold.bls.near_catalog.best.period_d} d — <ObsBadge kind="cross-check" /></li>
          </ul>
        </NeuCard>
        <NeuCard className="obs-panel">
          <h2 className="obs-h2">Co nevíme</h2>
          <ul className="obs-list">
            <li>Jeden sektor nestačí oddělit posun epochy od korekce periody ({c.period_correction_implied_s.toFixed(3)} s).</li>
            <li>Korelovaný šum {c.correlated_noise_factor_at_transit_scale.toFixed(3)}× zvětšuje chybu; odhad je v jeho rámci.</li>
            <li>Žádný de-trending ani kalibrace kontaminace; zdrojová data jsou SPOC PDCSAP.</li>
            <li>Chybí nezávislé měření z druhého sektoru — to by rozhodlo.</li>
          </ul>
        </NeuCard>
      </div>

      <div className="obs-actions">
        <Link to="/systems" className="obs-link">Systémy a planety →</Link>
        <Link to="/lab" className="obs-link">Otevřít laboratoř →</Link>
        <Link to="/viz" className="obs-link">Vizualizace dat →</Link>
        <Link to="/research" className="obs-link">Výzkumné poznámky →</Link>
      </div>

      <p className="obs-source">SHA-256 zdroje: {fold.sha256}</p>
    </div>
  );
}
