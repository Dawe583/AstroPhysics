import { TransitPlate } from "@/components/observatory/TransitPlate";
import { EpochInspector } from "@/components/observatory/EpochInspector";
import "@/styles/transit.css";
import { Link } from "react-router-dom";
import { MathFormula } from "@/components/ui/MathFormula";
import fold from "@/data/trappist1-b-fold.json";
import recent from "@/data/recent-results.json";
import { CatalogueTable } from "@/components/ui/CatalogueTable";
import { NeuCard } from "@/components/ui";
import { localeTagFor } from "@/lib/utils";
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
        {note && <span className="obs-kpi-note">{note}</span>}
      </div>
    </div>
  );
}

const { offsets_min: offsets, depths_pct: depths, errors_pct: errors, best } = fold.epoch_scan;
const { near_catalog: near, blind_1_20d: wide } = fold.bls;

// Always include the optimum, then evenly spaced reference samples for the table.
const tableRows = offsets.flatMap((offset, i) => i % 64 === 0 || offset === best.offset_min
  ? [{ offset, depth: depths[i], err: errors[i] }]
  : []);

function decimal(value: number, precision: number, en: boolean): string {
  const digits = value.toFixed(precision).replace("-", "−");
  return en ? digits : digits.replace(".", ",");
}

function EpochScanChart() {
  const { t, language } = useI18n();
  const en = language === "en";
  return (
    <div className="obs-chart">
      <EpochInspector />
      <CatalogueTable label={t("Srovnání hloubek tranzitu TRAPPIST-1 b")}
        context={<span>{t("Srovnání hloubek tranzitu TRAPPIST-1 b (znaménko: záporné = pokles toku)")}</span>}>
        <table className="obs-table">
          <caption className="sr-only">{t("Srovnání hloubek tranzitu TRAPPIST-1 b (znaménko: záporné = pokles toku)")}</caption>
          <thead>
            <tr><th scope="col">{t("Měření")}</th><th scope="col">{t("Hloubka (%)")}</th><th scope="col">{t("Významnost")}</th><th scope="col">{t("Verdikt")}</th></tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{en ? "Catalog fold" : "Naivní fold"} (0&nbsp;min)</th>
              <td>+{decimal(fold.archive_fold.depth_pct, 6, en)} ± {decimal(fold.archive_fold.depth_err_pct, 6, en)}</td>
              <td>{decimal(fold.archive_fold.snr, 3, en)} σ</td>
              <td>{en ? "not a measurement of the planet" : "není měření planety"}</td>
            </tr>
            <tr>
              <th scope="row">{en ? "Scan" : "Sken"} ({decimal(fold.epoch_scan.best.offset_min, 5, en)}&nbsp;min)</th>
              <td>{decimal(fold.epoch_scan.best.depth_pct, 6, en)} ± {decimal(fold.epoch_scan.best.depth_err_pct, 6, en)}</td>
              <td>{decimal(fold.epoch_scan.best.significance, 3, en)} σ / {decimal(fold.epoch_scan.best.significance_after_trials, 3, en)} σ {en ? "after" : "po"} {fold.epoch_scan.n_trials}</td>
              <td>{en ? "candidate, phase selected from data" : "kandidát, fáze z dat"}</td>
            </tr>
            <tr>
              <th scope="row">{en ? "Published" : "Publikovaná"}</th>
              <td>−{decimal(fold.conclusion.published_depth_pct, 4, en)}</td>
              <td>{en ? "difference" : "rozdíl"} {decimal(fold.conclusion.difference_sigma, 3, en)} σ</td>
              <td>{en ? "reference, not the result of this scan" : "srovnávací hodnota, ne výsledek tohoto skenu"}</td>
            </tr>
          </tbody>
        </table>
      </CatalogueTable>
      <details className="obs-details">
        <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
        <CatalogueTable label={t("Tabulka hodnot (textová alternativa)")}>
        <table className="obs-table">
          <caption>{en ? "Selected samples and the deepest dip" : "Vybrané vzorky a nejhlubší pokles"}</caption>
          <thead><tr><th scope="col">{t("Posun (min)")}</th><th scope="col">{t("Hloubka (%)")}</th><th scope="col">{t("± chyba")}</th></tr></thead>
          <tbody>
            {tableRows.map(r => (
              <tr key={r.offset}><th scope="row">{decimal(r.offset, 5, en)}</th><td>{decimal(r.depth, 6, en)}</td><td>{decimal(r.err, 6, en)}</td></tr>
            ))}
          </tbody>
        </table>
        </CatalogueTable>
      </details>
      <p className="obs-caption">
        {en ? "Best offset:" : "Nejlepší řešení:"} <b>{decimal(best.offset_min, 5, en)}&nbsp;min</b>, {en ? "depth" : "hloubka"} <b>{decimal(Math.abs(best.depth_pct), 6, en)} ± {decimal(best.depth_err_pct, 6, en)}&nbsp;%</b>.{" "}
        {en ? "The period comes from the catalog; only the phase is selected from the data." : "Perioda je převzatá z katalogu, pouze fázi hledáme v datech."}
      </p>
    </div>
  );
}

export default function ObservatoryPage() {
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const localeTag = localeTagFor(language);
  const en = language === "en";
  const c = fold.conclusion;
  return (
    <div className="obs-page">
      <TransitPlate />
      <EpochScanChart />

      <div className="obs-kpi-grid obs-transit-metrics">
        <ObsKpi label={t("Publikovaná hloubka")} value={decimal(c.published_depth_pct, 4, en)} unit="%" provenance="quoted" note="NASA Exoplanet Archive" />
        <ObsKpi label={t("Rekonstruovaná hloubka")} value={decimal(c.recovered_depth_pct, 6, en)} unit="%" provenance="derived" note={`± ${decimal(c.recovered_depth_err_pct, 6, en)}`} />
        <ObsKpi label={t("Významnost")} value={decimal(c.significance_after_trials, 3, en)} unit="σ" provenance="derived" note={en ? `after ${fold.epoch_scan.n_trials} trials` : `po ${fold.epoch_scan.n_trials} zkoušených posunech`} />
        <ObsKpi label={t("Posun epochy")} value={`+${decimal(c.phase_offset_min, 1, en)}`} unit="min" provenance="derived" note={`${decimal(c.phase_offset_in_cycles, 5, en)} ${en ? "cycles" : "cyklu"}`} />
        <ObsKpi label={t("Korelovaný šum")} value={decimal(c.correlated_noise_factor_at_transit_scale, 3, en)} unit="×" provenance="derived" note={en ? "at the transit timescale" : "v měřítku tranzitu"} />
        <ObsKpi label={t("Rozdíl vůči publikované")} value={`+${decimal(c.difference_sigma, 3, en)}`} unit="σ" provenance="derived" note={en ? "without correlated noise" : "bez korelovaného šumu"} />
      </div>

      <details className="obs-method">
        <summary>{en ? "How can a light curve tell us the planet’s radius?" : "Jak ze světelné křivky odhadneme poloměr planety?"}</summary>
        <p>{en ? "Compare the star’s flux during transit with the out-of-transit flux. For an opaque planet entirely in front of a uniformly bright stellar disk, the fractional loss of light equals the fraction of the covered area:" : "Porovnáme tok hvězdy během přechodu planety před diskem s tokem mimo tranzit. Pro neprůhlednou planetu plně před rovnoměrně zářícím diskem je relativní úbytek světla roven poměru zakrytých ploch:"}</p>
        <MathFormula display tex={String.raw`\delta = 1-\frac{F_{\rm in}}{F_{\rm out}} \simeq \left(\frac{R_p}{R_\star}\right)^2`} label={en ? "Transit depth and radius ratio" : "Tranzitní hloubka a poměr poloměrů"} />
        {en ? (
          <p>Flux changes are negative on the plot, but depth here is positive. The published depth of {c.published_depth_pct}% implies an approximate radius ratio of {Math.sqrt(c.published_depth_pct / 100).toFixed(3)} in this model. It is not a new measurement. Grazing transits, limb darkening or contaminating light require more than an area ratio.</p>
        ) : <p>V grafu znamená pokles zápornou změnu toku, v této rovnici je hloubka kladná. Publikovaných {decimal(c.published_depth_pct, 4, en)}&nbsp;% dává v tomto modelu poměr poloměrů přibližně {Math.sqrt(c.published_depth_pct / 100).toLocaleString(localeTag, { maximumFractionDigits: 3 })}. Není to nové měření. Při okrajovém přechodu, ztemnění okraje hvězdy nebo příměsi světla další hvězdy samotný poměr ploch nestačí.</p>}
        <a className="obs-link" href="https://doi.org/10.3847/PSJ/abd022">{en ? "Agol et al. (2021): TRAPPIST-1 system parameters" : "Agol a kol. (2021): parametry systému TRAPPIST-1"}</a>
      </details>

      <div className="obs-columns" lang={language}>
        <NeuCard className="obs-panel obs-notes">
          <h2 className="obs-h2">{en ? "What we know" : "Co víme"}</h2>
          <ul className="obs-list">
            <li>
              {en ? "Catalog period" : "Katalogová perioda"} {decimal(fold.ephemeris.period_d, 6, en)}&nbsp;d,{" "}
              <MathFormula tex="T_0" /> {decimal(fold.ephemeris.t0_bjd, 6, en)} BJD — <ObsBadge kind="quoted" />
            </li>
            <li>
              {en ? "Transit duration" : "Délka tranzitu"} {decimal(fold.ephemeris.duration_h, 3, en)}&nbsp;h
              {" "}(= {decimal(fold.ephemeris.duration_h * 60, 1, en)}&nbsp;min) — <ObsBadge kind="quoted" />
            </li>
            <li>
              {en ? "The radius ratio implies a depth of about 0.737%; the catalog gives" : "Z poměru poloměrů vychází hloubka přibližně 0,737 %, v katalogu je"}{" "}
              {decimal(c.published_depth_pct, 4, en)}&nbsp;% — <ObsBadge kind="derived" /> <ObsBadge kind="cross-check" />
            </li>
            <li>
              {fold.quality.n_usable.toLocaleString(localeTag)} {en ? "usable cadences out of" : "použitelných kadencí z"}{" "}
              {fold.quality.n_cadences.toLocaleString(localeTag)} — <ObsBadge kind="derived" />
            </li>
            <li>
              {en ? "On the same TESS Sector 70 light curve (20 s cadence), BLS peaks at" : "Na stejných datech TESS ze sektoru 70 (kadence 20 s) má BLS maximum při"}{" "}
              <b>{decimal(near.best.period_d, 6, en)}&nbsp;d</b>{" "}
              {en ? "within ±3% of the catalog period. The wider scan" : "v pásmu ±3 % kolem katalogové periody. Širší sken"}{" "}
              ({wide.period_range_d.join("–")}&nbsp;d) {en ? "peaks at" : "má maximum při"}{" "}
              <b>{decimal(wide.best.period_d, 6, en)}&nbsp;d</b>. <ObsBadge kind="cross-check" />
            </li>
          </ul>
        </NeuCard>
        <NeuCard className="obs-panel obs-notes">
          <h2 className="obs-h2">{en ? "What remains uncertain" : "Co nevíme"}</h2>
          <ul className="obs-list">
            <li>
              {en ? "One sector cannot distinguish an epoch shift from a possible period correction" : "Jeden sektor nestačí k rozlišení posunu epochy od možné korekce periody"}{" "}
              ({decimal(c.period_correction_implied_s, 3, en)}&nbsp;s).
            </li>
            <li>
              {en
                ? "The searches also test different sets of transit durations. The wider scan may pick up an alias (an apparent period). This is not independent confirmation or evidence of a new discovery."
                : "Skeny se liší i výběrem délek tranzitu. Širší sken může zachytit alias, tedy zdánlivou periodu. Nejde o nezávislé potvrzení ani o důkaz nového objevu."}
            </li>
            <li>
              {en ? "Correlated noise increases the uncertainty by a factor of" : "Korelovaný šum zvětšuje nejistotu"}{" "}
              {decimal(c.correlated_noise_factor_at_transit_scale, 3, en)}{en ? "." : "×."}
            </li>
            <li>{en ? "The SPOC PDCSAP flux was used without further detrending or contamination correction." : "Tok SPOC PDCSAP jsme použili bez dalšího odstranění trendu nebo korekce kontaminace."}</li>
            <li>{en ? "An independent check using another sector is still missing." : "Chybí nezávislé ověření pomocí dalšího sektoru."}</li>
          </ul>
        </NeuCard>
      </div>

      <div className="obs-actions">
        <Link to="/prehled" className="obs-link">{t("Přehled")} →</Link>
        <Link to="/systems" className="obs-link">{t("Systémy a planety →")}</Link>
        <Link to="/gw" className="obs-link">{t("Gravitační vlny →")}</Link>
        <Link to="/lab" className="obs-link">{t("Otevřít laboratoř →")}</Link>
        <Link to="/viz" className="obs-link">{t("Vizualizace dat →")}</Link>
        <Link to="/research" className="obs-link">{t("Výzkumné poznámky →")}</Link>
      </div>

      <p className="obs-source">{en ? "Source" : "Zdroj"}: {fold.source} · SHA-256: {fold.sha256}</p>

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
                {[item, ...(item.additionalSources ?? [])].map(({ source, url }) => (
                  <a key={url} className="obs-link" href={url} target="_blank" rel="noopener noreferrer">
                    {source}
                    <svg className="obs-external-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                      <path d="M6 3H3.75A.75.75 0 0 0 3 3.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75V10" />
                      <path d="M9 2.75h4.25V7M13 3 7.5 8.5" />
                    </svg>
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
