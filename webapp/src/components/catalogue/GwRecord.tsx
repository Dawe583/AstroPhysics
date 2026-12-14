import { ExternalLink } from "lucide-react";
import { RecordPicker } from "./RecordPicker";
import { MathFormula } from "@/components/ui/MathFormula";
import type { DerivedGw } from "@/lib/astro/gwCatalog";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const intervalFields = [
  { key: "m1", symbol: "m_1", name: "Primární hmotnost", unit: "M_\\odot" },
  { key: "m2", symbol: "m_2", name: "Sekundární hmotnost", unit: "M_\\odot" },
  { key: "mc", symbol: "\\mathcal{M}", name: "Chirpová hmotnost", unit: "M_\\odot" },
  { key: "dl", symbol: "D_L", name: "Zářivá vzdálenost", unit: "\\mathrm{Mpc}" },
] as const;

function intervalTex(value: number, lower: number, upper: number, en: boolean): string {
  const number = (v: number) => en ? String(v) : String(v).replace(".", "{,}");
  return `${number(value)}_{${number(lower)}}^{+${number(upper)}}`;
}

const gwoscReference = "GWOSC GWTC-2.1 catalog table";
const gwoscTable = "https://gwosc.org/eventapi/html/GWTC-2.1-confident/";
// Pin each row's version from the release table (?pagesize=all), not the latest event.
const gwoscVersions = new Map([
  ["GW150914", 4], ["GW151012", 4], ["GW151226", 3], ["GW170104", 3],
  ["GW170608", 4], ["GW170814", 4], ["GW170823", 2], ["GW190412", 4],
  ["GW190425", 3], ["GW190521", 4], ["GW190814", 3],
]);

function catalogueUrl(reference: string) {
  if (reference === gwoscReference) return gwoscTable;
  const paper = /^arXiv:(\d{4}\.\d{4,5})$/.exec(reference);
  return paper ? "https://arxiv.org/abs/" + paper[1] : undefined;
}

function GwIntervals({ selected }: { selected: DerivedGw }) {
  const { t, language } = useI18n();
  const en = language === "en";
  const fmt = new Intl.NumberFormat(localeTagFor(language), { maximumFractionDigits: 6 }).format;
  // A common origin and scale for the three source-frame masses. Distance stays off this axis.
  const ceiling = Math.max(...intervalFields.filter(f => f.key !== "dl").map(({ key }) =>
    selected[key] + (Number.isFinite(selected[`${key}hi`]) ? selected[`${key}hi`] : 0)));
  const step = ceiling < 3 ? 0.5 : ceiling < 20 ? 2 : ceiling < 60 ? 5 : 20;
  const limit = Math.ceil(ceiling / step) * step;
  const pct = (value: number) => `${100 * value / limit}%`;

  return (
    <div className="gw-intervals">
      <h3>{t("Katalogové intervaly")}</h3>
      <p className="record-note">
        {selected.ci_level == null
          ? (en ? "The catalogue excerpt does not specify the interval level." : "Hladina intervalu není v tomto výřezu uvedena.")
          : (en ? `${selected.ci_level} % credible intervals.` : `Věrohodnostní intervaly: ${selected.ci_level} %.`)}
        {" "}{en
          ? "The point marks the central estimate. The indices show offsets; the range gives the calculated bounds."
          : "Bod značí centrální odhad, indexy odchylky od něj. Číselný rozsah uvádí dopočítané meze."}
      </p>
      <div className="gw-scale">
        <span>0</span>
        <span>{en ? "Mass scale for this event" : "Měřítko hmotností pro tuto událost"}</span>
        <span>{fmt(limit)} M☉</span>
      </div>
      <dl className="obs-intervals">
        {intervalFields.map(({ key, name, symbol, unit }) => {
          const value = selected[key];
          const lo = selected[`${key}lo`];
          const hi = selected[`${key}hi`];
          const valid = Number.isFinite(lo) && Number.isFinite(hi);
          const unitName = key === "dl" ? "Mpc" : "M☉";
          const bounds = `${fmt(value + lo)} – ${fmt(value + hi)} ${unitName}`;
          return (
            <div key={key} className={key === "dl" ? "gw-distance" : "gw-mass"}>
              <dt>{t(name)}</dt>
              <dd>
                {!valid ? t("Interval ve výřezu chybí") : <>
                  <MathFormula tex={`${symbol} = ${intervalTex(value, lo, hi, en)}\\,${unit}`} />
                  <span className="gw-bounds">
                    <span className="sr-only">{en ? "Bounds: " : "Meze: "}</span>{bounds}
                  </span>
                  {key !== "dl" && (
                    <span className="gw-track" aria-hidden="true">
                      <span className="gw-span" style={{ left: pct(value + lo), width: pct(hi - lo) }} />
                      <span className="gw-point" style={{ left: pct(value) }} />
                    </span>
                  )}
                </>}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

interface GwRecordProps {
  selected: DerivedGw;
  unknownEvent: boolean;
  rows: DerivedGw[];
  onSelect: (id: string) => void;
}

export function GwRecord({ selected, unknownEvent, rows, onSelect }: GwRecordProps) {
  const { t, language } = useI18n();
  const en = language === "en";
  const locale = localeTagFor(language);
  const quoted = new Intl.NumberFormat(locale, { maximumFractionDigits: 8 }).format;
  const derived = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format;
  const reference = selected.src_ref ?? selected.cat;
  const href = catalogueUrl(reference);
  const version = reference === gwoscReference && selected.src_catalog === "GWTC-2.1"
    ? gwoscVersions.get(selected.id) : undefined;
  const unknown = t("nevydáno");

  return (
    <section id="gw-detail" tabIndex={-1} className="obs-panel gw-reader" aria-label={t("Detail události {id}", { id: selected.id })}>
      {/* Keep the scroll target in place when the link notice disappears. */}
      <p className={unknownEvent ? "record-note mb-3" : "sr-only"} role="status" aria-atomic="true">
        {unknownEvent
          ? (en
            ? `The linked event is not in this catalogue. Showing ${selected.id} instead.`
            : `Událost z odkazu není v tomto katalogu. Zobrazuje se ${selected.id}.`)
          : t("Událost {id}", { id: selected.id })}
      </p>
      <div className="gw-head">
        <div>
          <div className="gw-stamp"><time dateTime={selected.date}>{selected.date}</time> · {selected.cat}</div>
          <h2 className="obs-h2">{selected.id}</h2>
        </div>
        <RecordPicker kind="event" rows={rows} value={selected.id} onSelect={onSelect} />
      </div>
      <div className="obs-kpi-grid record-tally">
        <div className="obs-kpi">
          <div className="obs-kpi-label">{en ? "Chirp mass (catalogue)" : "Chirpová hmotnost (katalog)"}</div>
          <div className="obs-kpi-value">{quoted(selected.mc)} <span className="obs-kpi-unit">M☉</span></div>
          <div className="obs-kpi-foot"><span className="obs-badge obs-badge--quoted" lang="en">quoted</span></div>
        </div>
        <div className="obs-kpi">
          <div className="obs-kpi-label">{en ? "Chirp mass (calculated)" : "Chirpová hmotnost (výpočet)"}</div>
          <div className="obs-kpi-value">{derived(selected.chirpCalculated)} <span className="obs-kpi-unit">M☉</span></div>
          <div className="obs-kpi-foot"><span className="obs-badge obs-badge--derived" lang="en">derived</span></div>
        </div>
        <div className="obs-kpi">
          <div className="obs-kpi-label">{t("Poměr hmot")} <MathFormula tex="q=m_2/m_1" /></div>
          <div className="obs-kpi-value">{derived(selected.massRatio)}</div>
          <div className="obs-kpi-foot"><span className="obs-badge obs-badge--derived" lang="en">derived</span></div>
        </div>
        <div className="obs-kpi">
          <div className="obs-kpi-label">{t("Zbytek po srážce")}</div>
          <div className="obs-kpi-value">{selected.remnantMass == null ? unknown :
            <>{quoted(selected.remnantMass)} <span className="obs-kpi-unit">M☉</span></>}</div>
          {selected.remnantMass != null && <div className="obs-kpi-foot"><span className="obs-badge obs-badge--quoted" lang="en">quoted</span></div>}
        </div>
      </div>
      <div className="gw-evidence">
        <GwIntervals selected={selected} />
        <div className="gw-reading">
          <h3>{en ? "Signal and source" : "Signál a zdroj"}</h3>
          <dl className="gw-facts">
            <div><dt>{en ? "Signal-to-noise ratio" : "Poměr signálu k šumu"}</dt><dd>{quoted(selected.snr)}</dd></div>
            <div><dt>{en ? "Redshift" : "Rudý posuv"}</dt><dd>{quoted(selected.z)}</dd></div>
            <div><dt>{t("Četnost falešných poplachů (FAR):")}</dt><dd>{selected.far == null ? unknown :
              <>{selected.far.toExponential(2)} <MathFormula tex="\mathrm{yr}^{-1}" label={t("za rok")} /></>}</dd></div>
            <div><dt><MathFormula tex="p_{\mathrm{astro}}" /></dt><dd>{selected.pastro == null ? unknown : quoted(selected.pastro)}</dd></div>
            {selected.radiatedMass != null && (
              <div><dt>{en ? "Radiated mass (difference)" : "Vyzářená hmotnost (rozdíl)"}</dt><dd>{derived(selected.radiatedMass)} M☉</dd></div>
            )}
          </dl>
          <p className="record-note">
            {selected.class_src === "ambiguous" && <strong>{en ? "This classification is uncertain. " : "Klasifikace této události je nejistá. "}</strong>}
            {en ? `${selected.gwClass} is derived from a 3 M☉ component-mass cut, not a measurement of composition.`
              : `Třída ${selected.gwClass} vychází z hranice 3 M☉ pro jednotlivé složky, nikoli z měření složení.`}
          </p>
          {selected.far != null && <p className="record-note">
            {en ? "This excerpt stores only the numeric FAR. Check the source to see whether it is an upper limit."
              : "Výřez ukládá u FAR jen číslo. Zda jde o horní mez, ověř v původním zdroji."}
          </p>}
          {selected.remnantExceedsTotal && (
            <p className="record-note">
              {en ? "The catalogue remnant mass" : "Katalogové"} <MathFormula tex="m_f" /> ({quoted(selected.remnantMass ?? 0)} M☉)
              {en ? " reaches or exceeds " : " dosahuje nebo převyšuje součet "}<MathFormula tex="m_1+m_2" /> ({derived(selected.totalMass)} M☉).
              {en ? " Radiated mass is not calculated." : " Vyzářená hmotnost se nepočítá."}
              {selected.gwClass === "BNS" && (en ? " This is not a black-hole remnant mass." : " Nejde o hmotnost černé díry po srážce.")}
            </p>
          )}
          <div className="record-citation">
            <strong>{en ? "Source" : "Zdroj"}</strong>
            {version !== undefined && (
              <a href={`${gwoscTable}${selected.id}/v${version}/`} rel="noreferrer">
                {en ? `GWOSC record: ${selected.id} (version ${version})`
                  : `Záznam GWOSC: ${selected.id} (verze ${version})`}
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            )}
            {href ? <a href={href} rel="noreferrer">{reference} <ExternalLink size={15} aria-hidden="true" /></a> : <span>{reference}</span>}
            {selected.mass_frame === "source" && <p>{t("Hmotnosti jsou uvedené v soustavě zdroje.")}</p>}
          </div>
        </div>
      </div>
      <div className="gw-note">
        <span>{en ? "Local record note" : "Poznámka k místnímu záznamu"}</span>
        <p lang="en">{selected.note}</p>
      </div>
    </section>
  );
}
