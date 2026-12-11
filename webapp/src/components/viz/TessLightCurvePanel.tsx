import artifact from "@/data/l98-59-s2.json";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const W = 720;
const H = 280;
const PAD_L = 44;
const PAD_R = 28;
const PAD_T = 12;
const PLOT_H = 232;

const { product, stats, series, ephemeris, folds, vylouceni } = artifact;
const points: [number, number][] = series.points.map((p) => [p[0], p[1]]);
const xMin = stats.btjd_min;
const xMax = stats.btjd_max;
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

export default function TessLightCurvePanel() {
  const { t } = useI18n();
  const language = useI18n((s) => s.language);
  const fmtNum = (v: number, d = 2): string =>
    new Intl.NumberFormat(localeTagFor(language), { maximumFractionDigits: d }).format(v);
  const x = xAt;
  const y = yAt;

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

  const ariaLabel = t("Světelná křivka L 98-59, TESS sektor 2: {bins} binů po {binMinutes} minutách (medián), osa x BTJD {btjdMin} až {btjdMax}, osa y relativní tok PDCSAP dělený mediánem, největší mezera v datech {maxGap}\u00A0d", { bins: String(series.n_bins), binMinutes: String(series.bin_minutes), btjdMin: String(stats.btjd_min), btjdMax: String(stats.btjd_max), maxGap: String(stats.max_gap_days) });

  return (
    <div className="obs-panel" style={{ padding: 20 }}>
      <h2 className="obs-h2">{t("L 98-59 · TESS sektor 2 — skutečná světelná křivka")}</h2>

      <dl className="grid grid-cols-1 sm:grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-4 gap-y-1 mb-2 min-w-0">
        {productRows.map(([label, value]) => (
          <div key={label} style={{ display: "contents" }}>
            <dt style={{ fontWeight: 600 }}>{label}</dt>
            <dd style={{ margin: 0, minWidth: 0, overflowWrap: "anywhere" }}>{value}{badge("quoted")}</dd>
          </div>
        ))}
        {statsRows.map(([label, value]) => (
          <div key={label} style={{ display: "contents" }}>
            <dt style={{ fontWeight: 600 }}>{label}</dt>
            <dd style={{ margin: 0, minWidth: 0, overflowWrap: "anywhere" }}>{value}{badge("numeric")}</dd>
          </div>
        ))}
        {ephemeris.zdroje.map((z, i) => (
          <div key={z.soubor} style={{ display: "contents" }}>
            <dt style={{ fontWeight: 600 }}>{t("Zdroj efemeridy {n}", { n: String(i + 1) })}</dt>
            <dd style={{ margin: 0, minWidth: 0, overflowWrap: "anywhere" }}>{z.soubor} · SHA-256 {z.sha256}{badge("quoted")}</dd>
          </div>
        ))}
      </dl>

      <figure className="m-0">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="obs-chart-svg" style={{ width: "100%", height: "auto" }}>
          <line x1={PAD_L} y1={PAD_T + PLOT_H} x2={W - PAD_R} y2={PAD_T + PLOT_H} stroke="var(--nm-glass-border)" />
          <path d={path} fill="none" stroke="var(--nm-accent)" strokeWidth={1} />
          <text x={PAD_L - 6} y={y(yMin) + 3} textAnchor="end" fontSize={10} fill="var(--nm-muted)">{fmtNum(yMin, 4)}</text>
          <text x={PAD_L - 6} y={y(yMax) + 3} textAnchor="end" fontSize={10} fill="var(--nm-muted)">{fmtNum(yMax, 4)}</text>
          {ticks.map((t) => (
            <text key={t} x={x(t)} y={PAD_T + PLOT_H + 18} textAnchor="middle" fontSize={10} fill="var(--nm-muted)">{t}</text>
          ))}
          <text x={W / 2} y={H - 2} textAnchor="middle" fontSize={11} fill="var(--nm-muted)">BTJD [d]</text>
        </svg>
      </figure>
      <p className="obs-caption">
        {t("Křivka je odvozená: relativní tok PDCSAP dělený mediánem v mediánových binech po {binMinutes} minutách z {nBins} binů; statistiky výše jsou počítané v plném rozlišení z původního souboru.", { binMinutes: String(series.bin_minutes), nBins: fmtNum(series.n_bins, 0) })}
        {badge("derived")}
      </p>

      <h3 style={{ margin: "16px 0 8px" }}>{t("Hloubky tranzitů planet")}</h3>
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
      <p className="obs-caption" style={{ overflowWrap: "anywhere" }}>
        {t("Metoda měření: (medián relativního toku vně tranzitu − medián uvnitř)×10⁶ ppm; vnitřek |fáze| < dur/2, vně dur/2 < |fáze| ≤ 2·dur; body uvnitř tranzitu jiné planety jsou z obou sad vynechány. Chyba = 1,4826×MAD(vnější sady)×√(1/Nvstup+1/Nvýstup)×10⁶.")}
        {badge("numeric")}
      </p>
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
    </div>
  );
}
