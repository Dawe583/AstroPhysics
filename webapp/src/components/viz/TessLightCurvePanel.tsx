import { useState } from "react";
import { MathFormula } from "@/components/ui/MathFormula";
import artifact from "@/data/l98-59-s2.json";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const W = 720;
const PAD_L = 44;
const PAD_R = 28;
const PAD_T = 12;
const PLOT_H = 232;

const { product, stats, series, ephemeris, folds, vylouceni } = artifact;
const points: [number, number][] = series.points.map((p) => [p[0], p[1]]);
const xMin = stats.btjd_min;
// The last binned centre is slightly later than the final raw cadence.
const xMax = Math.max(stats.btjd_max, points[points.length - 1][0]);
const yMin = series.y_min ?? 0;
const yMax = series.y_max ?? 1;
const yPad = (yMax - yMin) * 0.1 || 0.001;
const yLo = yMin - yPad;
const yHi = yMax + yPad;

const xAt = (t: number) => PAD_L + ((t - xMin) / (xMax - xMin)) * (W - PAD_L - PAD_R);
const yAt = (v: number) => PAD_T + ((yHi - v) / (yHi - yLo)) * PLOT_H;

const gapThresholdD = (stats.gap_threshold_cadences * product.cadence_s) / 86400;
const segments: [number, number][][] = [];
for (const p of points) {
  const last = segments[segments.length - 1];
  if (last && p[0] - last[last.length - 1][0] <= gapThresholdD) last.push(p);
  else segments.push([p]);
}
const path = segments
  .map((seg) => seg.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(p[0]).toFixed(1)},${yAt(p[1]).toFixed(1)}`).join(""))
  .join("");

const ticks: number[] = [];
for (let t = Math.ceil(xMin / 5) * 5; t <= xMax; t += 5) ticks.push(t);

const tableRows = points.filter((_, i) => i % 10 === 0);

/** Choose a recorded median, not a synthetic sample in a gap. */
function nearestBin(time: number) {
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = Math.floor((hi + lo) / 2);
    if (points[mid][0] <= time) lo = mid;
    else hi = mid;
  }
  return time - points[lo][0] <= points[hi][0] - time ? lo : hi;
}

const plotW = W - PAD_L - PAD_R;
const xPct = (value: number) => `${100 * (xAt(value) - PAD_L) / plotW}%`;
const yPct = (value: number) => `${100 * (yAt(value) - PAD_T) / PLOT_H}%`;

function TessReading({ label }: { label: string }) {
  const language = useI18n(s => s.language);
  const en = language === "en";
  const [index, setIndex] = useState(() => Math.floor(points.length / 2));
  const [time, flux] = points[index];
  const format = new Intl.NumberFormat(localeTagFor(language), {
    maximumFractionDigits: 6, useGrouping: false,
  }).format;
  const fluxLabel = en ? "Relative flux" : "Relativní tok";
  return (
    <figure className="tess-reading">
      <div className="tess-heading">
        <span>{fluxLabel} · PDCSAP</span><span>BTJD [d]</span>
      </div>
      <div className="tess-plot">
        <svg viewBox={`${PAD_L} ${PAD_T} ${plotW} ${PLOT_H}`} preserveAspectRatio="none" role="img"
          aria-label={label} onPointerUp={event => {
            if (event.button !== 0 || !event.isPrimary) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const t = xMin + (event.clientX - rect.left) / rect.width * (xMax - xMin);
            setIndex(nearestBin(t));
          }}>
          {ticks.map(tick => <line key={tick} x1={xAt(tick)} x2={xAt(tick)} y1={PAD_T} y2={PAD_T + PLOT_H} />)}
          {[yMin, 1, yMax].map(level => (
            <line key={level} x1={PAD_L} x2={W - PAD_R} y1={yAt(level)} y2={yAt(level)} />
          ))}
          <path d={path} fill="none" stroke="var(--trace)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </svg>
        <div aria-hidden="true" className="tess-axis">
          {[yMin, 1, yMax].map(v => <span key={v} style={{ top: yPct(v) }}>{format(v)}</span>)}
          {ticks.map(tick => <b key={tick} style={{ left: xPct(tick) }}>{tick}</b>)}
          <i style={{ left: xPct(time) }}><span style={{ top: yPct(flux) }} /></i>
        </div>
      </div>
      <div className="tess-readout">
        <label htmlFor="tess-bin">Bin {index + 1} / {points.length}</label>
        <span>BTJD {format(time)}</span>
        <span>{fluxLabel} <strong>{format(flux)}</strong></span>
      </div>
      <input id="tess-bin" type="range" min={1} max={points.length} step={1} value={index + 1}
        aria-label={en ? "Light curve bin" : "Bin světelné křivky"}
        aria-valuetext={`${index + 1} / ${points.length}, BTJD ${format(time)}, ${fluxLabel}: ${format(flux)}`}
        onChange={event => setIndex(event.currentTarget.valueAsNumber - 1)} />
      <figcaption className="record-note">{en
        ? "Tap the curve for the nearest recorded bin. The slider follows bin order, skipping gaps in time."
        : "Klepnutím do grafu vybereš nejbližší zaznamenaný bin. Posuvník prochází biny v pořadí a mezery v čase přeskočí."}</figcaption>
    </figure>
  );
}

function DepthMethod() {
  const en = useI18n(s => s.language === "en");
  // Same masks and estimator as scripts/export-tess-slice.py; these are not the ten-minute display bins.
  const formula = String.raw`\begin{gathered}
    \delta_{\rm ppm}=10^6(\tilde F_{\rm out}-\tilde F_{\rm in})\\
    s=1.4826\,\operatorname{MAD}(F_{\rm out})\\
    \sigma_{\rm ppm}=10^6s\sqrt{\frac{1}{N_{\rm in}}+\frac{1}{N_{\rm out}}}
  \end{gathered}`;
  return (
    <div className="tess-method" style={{ overflowWrap: "anywhere" }}>
      <div>
        <h4>{en ? "From relative flux to transit depth" : "Od relativního toku k hloubce tranzitu"}</h4>
        <p>{en ? "For duration " : "Pro délku tranzitu "}<MathFormula tex="D" />
          {en ? " and time from mid-transit " : " a čas od jeho středu "}<MathFormula tex="\phi" />
          {en ? ", take " : " patří body s "}<MathFormula tex="|\phi|<D/2" />
          {en ? " as in-transit and " : " dovnitř a s "}<MathFormula tex="D/2<|\phi|\leq 2D" />
          {en ? " as out-of-transit. Exclude transits of other folded planets from both groups."
            : " vně tranzitu. Z obou skupin vynech body uvnitř tranzitů ostatních skládaných planet."}</p>
        <p><MathFormula tex="\tilde F" />{en ? " denotes median relative flux and " : " značí medián relativního toku a "}
          <MathFormula tex="N" />{en ? " the number of unbinned samples in each group. The error estimate uses the median absolute deviation outside transit."
            : " počet původních bodů v každé skupině, nikoli počet binů. Odhad chyby vychází z mediánu absolutních odchylek od mediánu mimo tranzit."}</p>
      </div>
      <MathFormula display label={en ? "Depth and error estimate in ppm" : "Odhad hloubky a chyby v ppm"} tex={formula} />
    </div>
  );
}

export default function TessLightCurvePanel() {
  const { t } = useI18n();
  const language = useI18n((s) => s.language);
  const en = language === "en";
  const fmtNum = (v: number, d = 2): string =>
    new Intl.NumberFormat(localeTagFor(language), { maximumFractionDigits: d }).format(v);

  const badge = (prov: string) => (
    <span className={`obs-badge obs-badge--${prov}`} style={{ marginLeft: 8 }}>{prov}</span>
  );

  const productRows: [string, string][] = [
    [t("MAST produkt"), product.mast_product],
    [t("Soubor FITS"), `${product.fits_file} (${fmtNum(product.fits_bytes, 0)} B)`],
    ["SHA-256", product.sha256],
    ["TIC", product.tic],
    [t("Sektor"), fmtNum(product.sector, 0)],
    [t("Mise"), product.mission],
    [t("Autor zpracování"), product.author],
    [t("Původ toku"), product.flux_origin],
    [t("Kadence"), `${fmtNum(product.cadence_s, 0)}\u00A0s`],
    [t("Časový formát"), product.time_format],
    [t("Hlavička FITS"), `${product.header.ORIGIN} · BJDREFI ${fmtNum(product.header.BJDREFI, 0)} · ${product.header.TIMESYS}`],
  ];
  const statsRows: [string, string][] = [
    [t("Řádků v archivu"), fmtNum(stats.n_rows_archive, 0)],
    [t("Bodů s příznakem kvality"), fmtNum(stats.n_quality_flagged, 0)],
    [t("Konečných bodů (použitých)"), fmtNum(stats.n_points_finite, 0)],
    [t("Medián toku"), `${fmtNum(stats.median_flux_e_s, 2)} e/s`],
    [t("Robustní rozptyl"), `${fmtNum(stats.robust_scatter_ppm, 1)}\u00A0ppm`],
    [t("Rozsah BTJD"), `${fmtNum(stats.btjd_min, 2)} – ${fmtNum(stats.btjd_max, 2)}`],
    [t("Rozpětí"), `${fmtNum(stats.span_days, 2)}\u00A0d`],
    [t("Podíl použitelných dat"), fmtNum(stats.usable_fraction, 4)],
    [t("Segmenty (mezera > 10 kadencí)"), fmtNum(stats.segments, 0)],
    [t("Největší mezera v datech"), `${fmtNum(stats.max_gap_days, 2)}\u00A0d`],
  ];

  const ariaLabel = t("Světelná křivka L 98-59, TESS sektor 2: {bins} binů po {binMinutes} minutách (medián), osa x BTJD {btjdMin} až {btjdMax}, osa y relativní tok PDCSAP dělený mediánem, největší mezera v datech {maxGap}\u00A0d", { bins: String(series.n_bins), binMinutes: String(series.bin_minutes), btjdMin: String(stats.btjd_min), btjdMax: String(xMax), maxGap: String(stats.max_gap_days) });

  return (
    <section className="obs-panel tess-signal">
      <h2 className="obs-h2">{t("L 98-59 · TESS sektor 2 — skutečná světelná křivka")}</h2>

      <TessReading label={ariaLabel} />
      <p className="obs-caption">
        {language === "en"
          ? `PDCSAP flux divided by its median: ${fmtNum(series.n_bins, 0)} medians in ${series.bin_minutes}-minute bins. The statistics below use the original full-resolution file.`
          : `Tok PDCSAP dělený mediánem: ${fmtNum(series.n_bins, 0)} mediánů po ${series.bin_minutes} minutách. Statistiky níže vycházejí z původního souboru v plném rozlišení.`}
        {badge("derived")}
      </p>

      <h3>{language === "en" ? "Product and quality checks" : "Produkt a kontrola dat"}</h3>
      <p className="record-note mb-3" id="tess-sector-dates" style={{ overflowWrap: "anywhere" }}>
        <a className="underline underline-offset-2" href="https://heasarc.gsfc.nasa.gov/docs/tess/sector2_summary.html" hrefLang="en" rel="noreferrer">
          {en ? "Sector 2 observing window (NASA)" : "Pozorovací období sektoru 2 (NASA)"}
        </a>: <time dateTime="2018-08-23">{en ? "23 Aug 2018" : "23. 8. 2018"}</time>
        {" – "}<time dateTime="2018-09-20">{en ? "20 Sep 2018" : "20. 9. 2018"}</time> (UTC).{" "}
        <a className="underline underline-offset-2" href="https://archive.stsci.edu/archive_news/2018/TESS-12-Dec/index.html" hrefLang="en" rel="noreferrer">
          {en ? "MAST announcement of public access to data from Sectors 1 and 2"
            : "Oznámení archivu MAST o zpřístupnění dat ze sektorů 1 a 2"}
        </a>: <time dateTime="2018-12-06">{en ? "6 Dec 2018" : "6. 12. 2018"}</time>.{" "}
        {en ? "These dates do not specify the exact coverage or release date of this FITS revision."
          : "Tyto údaje neurčují přesný rozsah měření ani datum vydání této verze souboru FITS."}
      </p>
      <div className="tess-citation">
        <dl className="tess-ledger">
          {productRows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}{badge("quoted")}</dd>
            </div>
          ))}
        </dl>
        <dl className="tess-ledger">
          {statsRows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}{badge("numeric")}</dd>
            </div>
          ))}
          {ephemeris.zdroje.map((z, i) => (
            <div key={z.soubor}>
              <dt>{t("Zdroj efemeridy {n}", { n: String(i + 1) })}</dt>
              <dd>{z.soubor} · SHA-256 {z.sha256}{badge("quoted")}</dd>
            </div>
          ))}
        </dl>
      </div>

      <h3>{t("Hloubky tranzitů planet")}</h3>
      <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Hloubky tranzitů planet")}>
        <table className="obs-table">
          <caption>
            {t("Hloubka tranzitu každé složené planety. Sloupeček katalogu je citovaný z PSComp (pl_trandep × 10⁴ ppm), měření je spočítané z této světelné křivky a rozdíl Δ = změřeno − katalog.")}
          </caption>
          <thead>
            <tr>
              <th scope="col">{t("Planeta")}</th>
              <th scope="col">{t("Katalog [ppm]")}{badge("quoted")}</th>
              <th scope="col">{t("Změřeno [ppm]")}{badge("numeric")}</th>
              <th scope="col">{t("Δ změřeno − katalog [ppm]")}{badge("derived")}</th>
              <th scope="col">{t("Body vstup")}</th>
              <th scope="col">{t("Body výstup")}</th>
            </tr>
          </thead>
          <tbody>
            {folds.map((fold) => (
              <tr key={fold.pl_name}>
                <th scope="row">
                  {fold.pl_name}
                  <div>{t("P {period}\u00A0d · dur {dur}\u00A0h", { period: fmtNum(fold.period_d, 4), dur: fmtNum(fold.dur_h, 2) })}</div>
                </th>
                <td className="mono">{fmtNum(fold.hloubka.catalog_ppm, 0)}</td>
                <td className="mono">{`${fmtNum(fold.hloubka.depth_ppm, 1)} ± ${fmtNum(fold.hloubka.err_ppm, 1)}`}</td>
                <td className="mono">{fmtNum(fold.hloubka.delta_ppm, 1)}</td>
                <td className="mono">{fmtNum(fold.hloubka.n_in, 0)}</td>
                <td className="mono">{fmtNum(fold.hloubka.n_out, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <DepthMethod />
      {vylouceni.length > 0 && (
        <p className="obs-caption">
          {t("Vyřazeny ze složení fází: {list}", { list: vylouceni.map((v) => t("{name} ({reason}: chybí {missing})", { name: v.pl_name, reason: v.duvod, missing: v.chybejici.join(", ") })).join(", ") })}
          {badge("derived")}
        </p>
      )}

      <details className="obs-details">
        <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot (textová alternativa)")}>
          <table className="obs-table">
            <caption>
              {t("Každý 10. bin z {nBins} binů po {binMinutes} minutách (medián); graf používá všechny biny, úplná řada je v artefaktu l98-59-s2.json.", { nBins: String(series.n_bins), binMinutes: String(series.bin_minutes) })}
            </caption>
            <thead>
              <tr><th scope="col">{t("BTJD [d]")}</th><th scope="col">{t("Relativní tok")}</th></tr>
            </thead>
            <tbody>
              {tableRows.map((p) => (
                <tr key={p[0]}>
                  <td className="mono">{fmtNum(p[0], 4)}</td>
                  <td className="mono">{fmtNum(p[1], 6)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="obs-source">
        {t("Produkt: {product} · SHA-256 {sha} · Jednosektorový produkt (výsledek 1 z vyhledávání 47 produktů) — nejde o celé pokrytí cíle v TESS.", { product: product.mast_product, sha: product.sha256 })}
      </p>
    </section>
  );
}
