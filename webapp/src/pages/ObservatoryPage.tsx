import { useMemo } from "react";
import { Link } from "react-router-dom";
import fold from "@/data/trappist1-b-fold.json";
import recent from "@/data/recent-results.json";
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
  const { path, band, baseline, bestX, bestY, tableRows } = useMemo(() => {
    const offsets = fold.epoch_scan.offsets_min as number[];
    const depths = fold.epoch_scan.depths_pct as number[];
    const best = fold.epoch_scan.best;
    const bestIndex = offsets.findIndex((x) => x === best.offset_min);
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
    const points = offsets.map((x, i) => ({ x, y: depths[i] }));
    const selected = points.filter((_, i) => i % step === 0);
    if (bestIndex >= 0 && !selected.some((p) => p.x === best.offset_min)) {
      selected.push(points[bestIndex]);
      selected.sort((a, b) => a.x - b.x);
    }
    const d = selected.map((p, i) => `${i === 0 ? "M" : "L"}${px(p.x).toFixed(2)},${py(p.y).toFixed(2)}`).join(" ");
    const withErr = selected.map((p) => ({ ...p, err: fold.epoch_scan.errors_pct[offsets.indexOf(p.x)] as number }));
    const band =
      withErr.map((p, i) => `${i === 0 ? "M" : "L"}${px(p.x).toFixed(2)},${py(p.y + p.err).toFixed(2)}`).join(" ") +
      " " +
      [...withErr].reverse().map((p) => `L${px(p.x).toFixed(2)},${py(p.y - p.err).toFixed(2)}`).join(" ") +
      " Z";
    return {
      path: d,
      band,
      baseline: py(-fold.conclusion.published_depth_pct),
      bestX: px(best.offset_min),
      bestY: py(best.depth_pct),
      tableRows: [
        { offset: best.offset_min, depth: best.depth_pct, err: best.depth_err_pct },
        ...points.filter((_, i) => i % 64 === 0).map((p) => ({ offset: p.x, depth: p.y, err: fold.epoch_scan.errors_pct[offsets.indexOf(p.x)] as number })),
      ].slice(0, 20),
    };
  }, []);

  const best = fold.epoch_scan.best;

  return (
    <div className="obs-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Epocha sken reálné TESS fotometrie TRAPPIST-1 b: hloubka tranzitu v procentech proti posunu epochy v minutách" className="obs-chart-svg">
        <line x1={0} y1={baseline} x2={W} y2={baseline} className="obs-chart-ref" />
        <text x={8} y={Math.max(16, baseline - 10)} className="obs-chart-label">
          publikovaná hloubka −{fold.conclusion.published_depth_pct} %
        </text>
        <path d={band} className="obs-chart-band" />
        <path d={path} className="obs-chart-line" />
        <circle cx={bestX} cy={bestY} r={5} className="obs-chart-peak" />
      </svg>
      <div className="obs-chart-axis">
        <span>−{Math.round(fold.epoch_scan.span_min / 2)} min</span>
        <span>0 min (katalogová efemerida)</span>
        <span>+{Math.round(fold.epoch_scan.span_min / 2)} min</span>
      </div>
      <p className="obs-caption">Hloubka v % · záporné hodnoty = pokles toku (tranzit). Pásmo ±1σ je statistická chyba; korelovaný šum 1,43× ji činí optimistickou.</p>
      <div className="ap-table-scroll" style={{ marginTop: 12 }} tabIndex={0} role="region" aria-label="Trojsrovnávací pohled na TRAPPIST-1 b">
        <table className="obs-table">
          <caption>Trojsrovnávací pohled na TRAPPIST-1 b (znaménko: záporné = pokles toku)</caption>
          <thead>
            <tr><th scope="col">Měření</th><th scope="col">Hloubka (%)</th><th scope="col">Významnost</th><th scope="col">Verdikt</th></tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Naivní fold (0 min)</th>
              <td>+{fold.archive_fold.depth_pct.toFixed(6)} ± {fold.archive_fold.depth_err_pct.toFixed(6)}</td>
              <td>{fold.archive_fold.snr.toFixed(3)} σ</td>
              <td>nění měření planety</td>
            </tr>
            <tr>
              <th scope="row">Sken ({fold.epoch_scan.best.offset_min} min)</th>
              <td>{fold.epoch_scan.best.depth_pct.toFixed(6)} ± {fold.epoch_scan.best.depth_err_pct.toFixed(6)}</td>
              <td>{fold.epoch_scan.best.significance.toFixed(3)} σ / {fold.epoch_scan.best.significance_after_trials.toFixed(3)} σ po {fold.epoch_scan.n_trials}</td>
              <td>kandidát, fáze z dat</td>
            </tr>
            <tr>
              <th scope="row">Publikovaná</th>
              <td>−{fold.conclusion.published_depth_pct.toFixed(4)}</td>
              <td>rozdíl {fold.conclusion.difference_sigma.toFixed(3)} σ</td>
              <td>shoda v rámci červeného šumu, ne soutěžní měření</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="sr-only">
        <p>Vzorky epocha skenu — celkem {fold.epoch_scan.n_trials} trialů po {fold.epoch_scan.step_min} min:</p>
        <ul>
          {tableRows.map((r, i) => (
            <li key={i}>Posun {r.offset} min: hloubka {r.depth} % (± {r.err})</li>
          ))}
        </ul>
      </div>
      <details className="obs-details">
        <summary>Tabulka hodnot (textová alternativa)</summary>
        <table className="obs-table" aria-hidden="true">
          <thead><tr><th scope="col">Posun (min)</th><th scope="col">Hloubka (%)</th><th scope="col">± chyba</th></tr></thead>
          <tbody>
            {tableRows.map((r, i) => (
              <tr key={i}><td>{r.offset}</td><td>{r.depth}</td><td>{r.err}</td></tr>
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
      <SectionHeader level={1}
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
          <ObsBadge kind="cross-check" /> <span className="obs-badge-source">zdroj: {fold.source}</span>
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
        <Link to="/gw" className="obs-link">Gravitační vlny →</Link>
        <Link to="/lab" className="obs-link">Otevřít laboratoř →</Link>
        <Link to="/viz" className="obs-link">Vizualizace dat →</Link>
        <Link to="/research" className="obs-link">Výzkumné poznámky →</Link>
      </div>

      <p className="obs-source">SHA-256 zdroje: {fold.sha256}</p>

      <section className="obs-page" aria-labelledby="recent-heading">
        <h2 id="recent-heading" className="obs-h2">Nedávné výsledky astrofyziky</h2>
        <div className="obs-kpi-grid">
          {recent.map((item) => (
            <article key={item.id} className="obs-kpi">
              <div className="obs-kpi-label">{item.status}</div>
              <h3 className="obs-recent-title">{item.title}</h3>
              <p className="obs-recent-numbers">{item.numbers}</p>
              <p className="obs-recent-uncertain"><strong>Nejisté:</strong> {item.uncertainty}</p>
              <div className="obs-kpi-foot">
                <ObsBadge kind="quoted" />
                <a className="obs-link" href={item.url} target="_blank" rel="noopener noreferrer">{item.source} ↗</a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
