import { useMemo } from "react";
import { Link } from "react-router-dom";
import { MathFormula } from "@/components/ui/MathFormula";
import fold from "@/data/trappist1-b-fold.json";
import recent from "@/data/recent-results.json";
import { NeuCard, SectionHeader } from "@/components/ui";
import { localeTagFor, pluralWord } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/store";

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
        {note && <span className="obs-kpi-note" lang="cs">{note}</span>}
      </div>
    </div>
  );
}

const W = 720;
const H = 240;

function EpochScanChart() {
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const { path, band, baseline, zeroY, bestX, bestY, tableRows } = useMemo(() => {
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
      zeroY: py(0),
      bestX: px(best.offset_min),
      bestY: py(best.depth_pct),
      tableRows: [
        { offset: best.offset_min, depth: best.depth_pct, err: best.depth_err_pct },
        ...points.filter((_, i) => i % 64 === 0).map((p) => ({ offset: p.x, depth: p.y, err: fold.epoch_scan.errors_pct[offsets.indexOf(p.x)] as number })),
      ].slice(0, 20),
    };
  }, []);

  const best = fold.epoch_scan.best;
  const offset = Math.round(best.offset_min);

  return (
    <div className="obs-chart">
      <div className="obs-reading-lead">
        <section className="obs-reading-lead__intro">
          <span className="section-heading__eyebrow">{t("Pozorovací protokol")}</span>
          <h2 lang="cs">V katalogovém čase tranzit nevidíme.</h2>
          <p>
            <span lang="cs">Co se stane, když okno posuneme? V měřeních TESS najdeme nejhlubší pokles o</span>{" "}
            <strong><span lang="cs">{offset}</span>{" "}<span lang={language}>{pluralWord(language, offset, language === "en" ? { one: "minute", other: "minutes" } : { one: "minuta", few: "minuty", other: "minut" })}</span></strong>{" "}
            <span lang="cs">později. Fázi jsme ale vybrali z týchž dat: nejde o nezávislé potvrzení předpovědi.</span>
          </p>
          <Link className="obs-link" to="/learn?tab=atlas">{t("Otevřít vědecký atlas →")}</Link>
        </section>
        <figure className="obs-reading-lead__figure">
          <h3>{t("Sken epochy tranzitu")}</h3>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("Sken epochy tranzitu TRAPPIST-1 b v datech TESS: hloubka tranzitu v procentech proti posunu epochy v minutách")} className="obs-chart-svg">
            <line x1={0} y1={baseline} x2={W} y2={baseline} className="obs-chart-ref" />
            <line x1={0} x2={W} y1={zeroY} y2={zeroY} className="obs-chart-zero" />
            <path d={band} className="obs-chart-band" />
            <path d={path} className="obs-chart-line" />
            <circle cx={bestX} cy={bestY} r={5} className="obs-chart-peak" />
          </svg>
          <div className="obs-chart-axis">
            <span>{Math.round(fold.epoch_scan.offsets_min[0])}&nbsp;min</span>
            <span>0&nbsp;min</span>
            <span>+{Math.round(fold.epoch_scan.offsets_min[fold.epoch_scan.offsets_min.length - 1])}&nbsp;min</span>
          </div>
          <figcaption className="obs-caption" lang="cs">Vodorovně: posun vůči katalogové epoše. Svisle: změna toku v procentech. Přerušovaná čára značí publikovanou hloubku −{fold.conclusion.published_depth_pct}&nbsp;%, bod nejlepší fázi. Pásmo je statistická chyba jednoho odhadu; nezahrnuje korelovaný šum.</figcaption>
        </figure>
      </div>
      <div className="ap-table-scroll" style={{ marginTop: 12 }} tabIndex={0} role="region" aria-label={t("Srovnání hloubek tranzitu TRAPPIST-1 b")}>
        <table className="obs-table">
          <caption>{t("Srovnání hloubek tranzitu TRAPPIST-1 b (znaménko: záporné = pokles toku)")}</caption>
          <thead>
            <tr><th scope="col">{t("Měření")}</th><th scope="col">{t("Hloubka (%)")}</th><th scope="col">{t("Významnost")}</th><th scope="col">{t("Verdikt")}</th></tr>
          </thead>
          <tbody lang="cs">
            <tr>
              <th scope="row">Naivní fold (0&nbsp;min)</th>
              <td>+{fold.archive_fold.depth_pct.toFixed(6)} ± {fold.archive_fold.depth_err_pct.toFixed(6)}</td>
              <td>{fold.archive_fold.snr.toFixed(3)} σ</td>
              <td>není měření planety</td>
            </tr>
            <tr>
              <th scope="row">Sken ({fold.epoch_scan.best.offset_min}&nbsp;min)</th>
              <td>{fold.epoch_scan.best.depth_pct.toFixed(6)} ± {fold.epoch_scan.best.depth_err_pct.toFixed(6)}</td>
              <td>{fold.epoch_scan.best.significance.toFixed(3)} σ / {fold.epoch_scan.best.significance_after_trials.toFixed(3)} σ po {fold.epoch_scan.n_trials}</td>
              <td>kandidát, fáze z dat</td>
            </tr>
            <tr>
              <th scope="row">Publikovaná</th>
              <td>−{fold.conclusion.published_depth_pct.toFixed(4)}</td>
              <td>rozdíl {fold.conclusion.difference_sigma.toFixed(3)} σ</td>
              <td>srovnávací hodnota, ne výsledek tohoto skenu</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="sr-only" lang="cs">
        <p>Vzorky epocha skenu — celkem {fold.epoch_scan.n_trials} trialů po {fold.epoch_scan.step_min}&nbsp;min:</p>
        <ul>
          {tableRows.map((r, i) => (
            <li key={i}>Posun {r.offset}&nbsp;min: hloubka {r.depth}&nbsp;% (± {r.err})</li>
          ))}
        </ul>
      </div>
      <details className="obs-details">
        <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
        <table className="obs-table" aria-hidden="true">
          <thead><tr><th scope="col">{t("Posun (min)")}</th><th scope="col">{t("Hloubka (%)")}</th><th scope="col">{t("± chyba")}</th></tr></thead>
          <tbody>
            {tableRows.map((r, i) => (
              <tr key={i}><td>{r.offset}</td><td>{r.depth}</td><td>{r.err}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
      <p className="obs-caption" lang="cs">
        Nejlepší řešení: <b>{best.offset_min}&nbsp;min</b>, hloubka <b>{Math.abs(best.depth_pct).toFixed(6)} ± {best.depth_err_pct.toFixed(6)}&nbsp;%</b>.
        Perioda je převzatá z katalogu, pouze fázi hledáme v datech.
      </p>
    </div>
  );
}

export default function ObservatoryPage() {
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const localeTag = localeTagFor(language);
  const c = fold.conclusion;
  return (
    <div className="obs-page">
      <SectionHeader level={1}
        eyebrow={t("REÁLNÁ FOTOMETRIE · TESS SEKTOR 70")}
        title="TRAPPIST-1 b"
        sub={t("Vybraný systém · reálný produkt MAST, ne syntetická křivka")}
      />

      <EpochScanChart />

      <div className="obs-kpi-grid">
        <ObsKpi label={t("Publikovaná hloubka")} value={c.published_depth_pct.toFixed(4)} unit="%" provenance="quoted" note="NASA Exoplanet Archive" />
        <ObsKpi label={t("Rekonstruovaná hloubka")} value={c.recovered_depth_pct.toFixed(6)} unit="%" provenance="derived" note={`± ${c.recovered_depth_err_pct.toFixed(6)}`} />
        <ObsKpi label={t("Významnost")} value={c.significance_after_trials.toFixed(3)} unit="σ" provenance="derived" note={`po ${fold.epoch_scan.n_trials} zkoušených posunech`} />
        <ObsKpi label={t("Posun epochy")} value={`+${c.phase_offset_min.toFixed(1)}`} unit="min" provenance="derived" note={`${c.phase_offset_in_cycles} cyklu`} />
        <ObsKpi label={t("Korelovaný šum")} value={c.correlated_noise_factor_at_transit_scale.toFixed(3)} unit="×" provenance="derived" note="v měřítku tranzitu" />
        <ObsKpi label={t("Rozdíl vůči publikované")} value={`+${c.difference_sigma.toFixed(3)}`} unit="σ" provenance="derived" note="není shoda v čistém šumu" />
      </div>

      <details className="obs-method" lang="cs">
        <summary>Jak ze světelné křivky odhadneme poloměr planety?</summary>
        <p>Porovnáme tok hvězdy během přechodu planety před diskem s tokem mimo tranzit. Pro neprůhlednou planetu plně před rovnoměrně zářícím diskem je relativní úbytek světla roven poměru zakrytých ploch:</p>
        <MathFormula display tex={String.raw`\delta = 1-\frac{F_{\rm in}}{F_{\rm out}} \simeq \left(\frac{R_p}{R_\star}\right)^2`} label="Tranzitní hloubka a poměr poloměrů" />
        <p>V grafu znamená pokles zápornou změnu toku, v této rovnici je hloubka kladná. Publikovaných {c.published_depth_pct}&nbsp;% dává v tomto modelu poměr poloměrů přibližně {Math.sqrt(c.published_depth_pct / 100).toLocaleString(localeTag, { maximumFractionDigits: 3 })}. Není to nové měření. Při okrajovém přechodu, ztemnění okraje hvězdy nebo příměsi světla další hvězdy samotný poměr ploch nestačí.</p>
        <a className="obs-link" href="https://doi.org/10.3847/PSJ/abd022">Agol a kol. (2021): parametry systému TRAPPIST-1</a>
      </details>

      <div className="obs-columns">
        <NeuCard className="obs-panel">
          <h2 className="obs-h2" lang="cs">Co víme</h2>
          <ul className="obs-list" lang="cs">
            <li>Perioda {fold.ephemeris.period_d}&nbsp;d, <MathFormula tex="T_0" /> {fold.ephemeris.t0_bjd} BJD — <ObsBadge kind="quoted" /></li>
            <li>Délka tranzitu {fold.ephemeris.duration_h}&nbsp;h (= {(fold.ephemeris.duration_h * 60).toFixed(1)}&nbsp;min) — <ObsBadge kind="quoted" /></li>
            <li>Geometrický odhad z poměru poloměrů je přibližně 0,737&nbsp;%, v katalogu {c.published_depth_pct.toLocaleString(localeTag, { maximumFractionDigits: 4 })}&nbsp;% — <ObsBadge kind="derived" /> <ObsBadge kind="cross-check" /></li>
            <li>{fold.quality.n_usable} použitelných kadencí z {fold.quality.n_cadences} — <ObsBadge kind="derived" /></li>
            <li>BLS nezávisle nachází periodu {fold.bls.near_catalog.best.period_d}&nbsp;d — <ObsBadge kind="cross-check" /></li>
          </ul>
        </NeuCard>
        <NeuCard className="obs-panel">
          <h2 className="obs-h2" lang="cs">Co nevíme</h2>
          <ul className="obs-list" lang="cs">
            <li>Jeden sektor nestačí oddělit posun epochy od korekce periody ({c.period_correction_implied_s.toFixed(3)}&nbsp;s).</li>
            <li>Korelovaný šum {c.correlated_noise_factor_at_transit_scale.toFixed(3)}× zvětšuje chybu; odhad je v jeho rámci.</li>
            <li>Žádný de-trending ani kalibrace kontaminace; zdrojová data jsou SPOC PDCSAP.</li>
            <li>Chybí nezávislé měření z druhého sektoru — to by rozhodlo.</li>
          </ul>
        </NeuCard>
      </div>

      <div className="obs-actions">
        <Link to="/systems" className="obs-link">{t("Systémy a planety →")}</Link>
        <Link to="/gw" className="obs-link">{t("Gravitační vlny →")}</Link>
        <Link to="/lab" className="obs-link">{t("Otevřít laboratoř →")}</Link>
        <Link to="/viz" className="obs-link">{t("Vizualizace dat →")}</Link>
        <Link to="/research" className="obs-link">{t("Výzkumné poznámky →")}</Link>
      </div>

      <p className="obs-source">Zdroj: {fold.source} · SHA-256: {fold.sha256}</p>

      <section className="obs-page" aria-labelledby="recent-heading">
        <h2 id="recent-heading" className="obs-h2" lang="cs">Nedávné výsledky astrofyziky</h2>
        <div className="obs-results-grid">
          {recent.map((item) => (
            <article key={item.id} className="obs-kpi" lang="cs">
              <div className="obs-kpi-label">{item.status}</div>
              <h3 className="obs-recent-title">{item.title}</h3>
              <p className="obs-recent-numbers">{item.numbers}</p>
              <p className="obs-recent-uncertain"><strong>Nejisté:</strong> {item.uncertainty}</p>
              <div className="obs-kpi-foot">
                <ObsBadge kind="quoted" />
                <a className="obs-link" href={item.url} target="_blank" rel="noopener noreferrer">
                  {item.source}
                  <svg className="obs-external-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                    <path d="M6 3H3.75A.75.75 0 0 0 3 3.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75V10" />
                    <path d="M9 2.75h4.25V7M13 3 7.5 8.5" />
                  </svg>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
