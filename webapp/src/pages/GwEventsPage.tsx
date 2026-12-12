import { useMemo, useState } from "react";
import raw from "@/data/gw-events.json";
import { deriveGw, type DerivedGw, type GwEvent } from "@/lib/astro/gwCatalog";
import { CatalogueTable } from "@/components/ui/CatalogueTable";
import { SectionHeader } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const intervalFields = [
  { key: "m1", symbol: "m_1", name: "Primární hmotnost", unit: "M_\\odot" },
  { key: "m2", symbol: "m_2", name: "Sekundární hmotnost", unit: "M_\\odot" },
  { key: "mc", symbol: "\\mathcal{M}", name: "Chirpová hmotnost", unit: "M_\\odot" },
  { key: "dl", symbol: "D_L", name: "Zářivá vzdálenost", unit: "\\mathrm{Mpc}" },
] as const;

function intervalTex(value: number, lower: number, upper: number): string {
  const number = (v: number) => String(v).replace(".", "{,}");
  return `${number(value)}_{${number(lower)}}^{+${number(upper)}}`;
}

const events = (raw as GwEvent[]).map(deriveGw);

type SortKey = "id" | "m1" | "m2" | "totalMass" | "snr" | "dl" | "z";

const COLUMNS: { key: SortKey; label: string; spoken: string; tex?: string }[] = [
  { key: "id", label: "Událost", spoken: "událost" },
  { key: "m1", label: "m1", spoken: "primární hmotnost ve slunečních hmotnostech", tex: "m_1\\,[M_\\odot]" },
  { key: "m2", label: "m2", spoken: "sekundární hmotnost ve slunečních hmotnostech", tex: "m_2\\,[M_\\odot]" },
  { key: "totalMass", label: "M", spoken: "celková hmotnost ve slunečních hmotnostech", tex: "M\\,[M_\\odot]" },
  { key: "snr", label: "SNR", spoken: "poměr signálu k šumu" },
  { key: "dl", label: "D_L", spoken: "zářivá vzdálenost v megaparsekech", tex: "D_L\\,[\\mathrm{Mpc}]" },
  { key: "z", label: "z", spoken: "rudý posuv", tex: "z" },
];

function value(row: DerivedGw, key: SortKey): number | string {
  return row[key];
}

export default function GwEventsPage() {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "id", dir: 1 });
  const [selectedId, setSelectedId] = useState(events[0].id);
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const localeTag = localeTagFor(language);
  const nf = new Intl.NumberFormat(localeTag, { maximumFractionDigits: 2 });

  const rows = useMemo(() => {
    const copy = [...events];
    copy.sort((a, b) => {
      const va = value(a, sort.key);
      const vb = value(b, sort.key);
      if (typeof va === "string" || typeof vb === "string") return String(va).localeCompare(String(vb), localeTag) * sort.dir;
      return (va - vb) * sort.dir;
    });
    return copy;
  }, [sort, localeTag]);

  const selected = events.find((e) => e.id === selectedId) ?? events[0];

  const toggle = (key: SortKey) => {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === 1 ? -1 : 1 } : { key, dir: 1 }));
  };

  return (
    <div className="obs-page">
      <SectionHeader
        level={1}
        eyebrow={t("Katalog kompaktních objektů · GWTC")}
        title={t("Gravitační vlny")}
        sub={t("U {count} detekcí porovnej katalogové odhady s výpočtem ze složek dvojhvězdy. Výběrem události zobrazíš i nejistoty odhadu.", { count: String(events.length) })}
      />

      <span className="sr-only" role="status" aria-atomic="true">{t("Událost {id}", { id: selected.id })}</span>

      <details className="obs-method" lang="cs">
        <summary>Co prozradí zrychlování signálu o hmotnosti dvojice?</summary>
        <p>V rané fázi spirálového přibližování roste frekvence gravitační vlny. Pro téměř kruhovou dráhu dvou bodových těles její růst v nejnižším řádu určuje tato kombinace hmotností:</p>
        <MathFormula display tex="\mathcal M=\frac{(m_1m_2)^{3/5}}{(m_1+m_2)^{1/5}}" label="Chirpová hmotnost ze složek dvojice" />
        <p>V signálu měříme rudým posuvem zvětšenou hodnotu <MathFormula tex="\mathcal M_{\mathrm{det}}=(1+z)\mathcal M_{\mathrm{zdroj}}" />. Tabulka naopak porovnává hmotnosti ve stejné soustavě. Dosazením katalogových mediánů nemusí vyjít medián rozdělení odvozené veličiny; procentní rozdíl není významnost neshody.</p>
        <a className="obs-link" href="https://arxiv.org/abs/1608.01940">LIGO a Virgo: fyzika signálu GW150914</a>
      </details>

      <CatalogueTable label={t("Gravitační vlny")}
        context={<a href="#gw-detail" className="catalogue-current">{selected.id} <span aria-hidden="true">↓</span>
          <span className="sr-only">{t("Detail události {id}", { id: selected.id })}</span>
        </a>}>
        <table className="obs-table">
          <caption className="sr-only">{t("Detekce gravitačních vln: hmotnosti, vzdálenost, rudý posuv a poměr signálu k šumu. Kliknutím na hlavičku řadíš.")}</caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={sort.key === col.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
                >
                  <button type="button" className="obs-sort-btn" onClick={() => toggle(col.key)} aria-label={t("Řadit podle: {name}", { name: t(col.spoken) })}>
                    {col.tex ? <MathFormula tex={col.tex} /> : t(col.label)}
                    {sort.key === col.key ? (sort.dir === 1 ? " ↑" : " ↓") : ""}
                  </button>
                </th>
              ))}
              <th scope="col"><MathFormula tex="\mathcal M" /> {t("katalog")}</th>
              <th scope="col"><MathFormula tex="\mathcal M" /> {t("výpočet")}</th>
              <th scope="col">{t("Odchylka")}</th>
              <th scope="col">{t("Třída")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row">
                  <button type="button" className="obs-row-btn" onClick={() => setSelectedId(row.id)} aria-pressed={row.id === selectedId} aria-controls="gw-detail">
                    {row.id}
                  </button>
                </th>
                <td>{nf.format(row.m1)}</td>
                <td>{nf.format(row.m2)}</td>
                <td>{nf.format(row.totalMass)}</td>
                <td>{nf.format(row.snr)}</td>
                <td>{nf.format(row.dl)}</td>
                <td>{nf.format(row.z)}</td>
                <td>{nf.format(row.mc)}</td>
                <td>{nf.format(row.chirpCalculated)}</td>
                <td>{nf.format(row.chirpDeviationPct)}&nbsp;%</td>
                <td>{row.gwClass}{row.class_src === "ambiguous" && <span className="obs-muted"> ({t("nejistá")})</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CatalogueTable>

      <section id="gw-detail" tabIndex={-1} className="obs-panel p-4 sm:p-6" aria-label={t("Detail události {id}", { id: selected.id })}>
        <h2 className="obs-h2">{selected.id} · {selected.date} · {selected.cat}</h2>
        <div className="obs-kpi-grid">
          <div className="obs-kpi">
            <div className="obs-kpi-label">{t("Chirp mass (katalog)")}</div>
            <div className="obs-kpi-value">{nf.format(selected.mc)} <span className="obs-kpi-unit">M☉</span></div>
            <div className="obs-kpi-foot"><span className="obs-badge obs-badge--quoted">quoted</span></div>
          </div>
          <div className="obs-kpi">
            <div className="obs-kpi-label">{t("Chirp mass (vypočteno)")}</div>
            <div className="obs-kpi-value">{nf.format(selected.chirpCalculated)} <span className="obs-kpi-unit">M☉</span></div>
            <div className="obs-kpi-foot"><span className="obs-badge obs-badge--derived">derived</span></div>
          </div>
          <div className="obs-kpi">
            <div className="obs-kpi-label">{t("Poměr hmot")} <MathFormula tex="q=m_2/m_1" /></div>
            <div className="obs-kpi-value">{nf.format(selected.massRatio)}</div>
            <div className="obs-kpi-foot"><span className="obs-badge obs-badge--derived">derived</span></div>
          </div>
          <div className="obs-kpi">
            <div className="obs-kpi-label">{t("Zbytek po srážce")}</div>
            <div className="obs-kpi-value">{selected.remnantMass == null ? t("nevydáno") : `${nf.format(selected.remnantMass)}\u00A0M☉`}</div>
            <div className="obs-kpi-foot">{selected.remnantMass != null && <span className="obs-badge obs-badge--quoted">quoted</span>}</div>
          </div>
        </div>
        <h3 className="mt-5 text-lg font-semibold">{t("Katalogové intervaly")}</h3>
        <p className="obs-caption" lang="cs">{selected.ci_level != null ? `Věrohodnostní interval: ${selected.ci_level}\u00A0%. ` : "Hladina intervalu není v tomto výřezu uvedena. "}Horní a dolní index ukazují odchylky od centrálního odhadu, ne krajní hodnoty.</p>
        <dl className="obs-intervals">
          {intervalFields.map(({ key, name, symbol, unit }) => {
            const lo = selected[`${key}lo`];
            const hi = selected[`${key}hi`];
            return <div key={key}>
              <dt>{t(name)}</dt>
              <dd>{Number.isFinite(lo) && Number.isFinite(hi)
                ? <MathFormula tex={`${symbol} = ${intervalTex(selected[key], lo, hi)}\\,${unit}`} />
                : t("Interval ve výřezu chybí")}</dd>
            </div>;
          })}
        </dl>
        <p className="obs-source">{t("Zdroj: {ref}.", { ref: selected.src_ref ?? selected.cat })} {selected.mass_frame === "source" && t("Hmotnosti jsou uvedené v soustavě zdroje.")}</p>
        <p className="obs-caption" lang="en">{selected.note}</p>
        {selected.class_src === "ambiguous" && (
          <p className="obs-caption" lang="cs">
            Klasifikace této události je nejistá: odvozená třída {selected.gwClass} vychází z řezu
            hranicí 3&nbsp;M☉, nikoli z měření složení.
          </p>
        )}
        {selected.remnantExceedsTotal && (
          <p className="obs-caption" lang="cs">
            Katalogové <MathFormula tex="m_f" /> ({nf.format(selected.remnantMass ?? 0)}&nbsp;M☉) převyšuje součet <MathFormula tex="m_1+m_2" /> ({nf.format(selected.totalMass)}&nbsp;M☉), proto se vyzářená hmotnost nepočítá.
            {selected.gwClass === "BNS" && " U této události se dvěma neutronovými hvězdami nejde o hmotnost černé díry po srážce."}
          </p>
        )}
        <p className="obs-caption">
          {t("Četnost falešných poplachů (FAR):")} {selected.far == null ? t("nevydáno") : <>{selected.far.toExponential(2)} <MathFormula tex="\mathrm{yr}^{-1}" label={t("za rok")} /></>} · <MathFormula tex="p_{\mathrm{astro}}" />: {selected.pastro == null ? t("nevydáno") : nf.format(selected.pastro)}
          {selected.radiatedMass != null && ` ${t("· vyzářeno {value}\u00A0M☉", { value: nf.format(selected.radiatedMass) })}`}
        </p>
      </section>

      <p className="obs-source" lang="cs">
        Data: astro-studio gw-events.js (výběr GWTC). Odchylka v procentech: <MathFormula tex="100\left(\mathcal M_{\text{calc}}/\mathcal M_{\mathrm{katalog}}-1\right)" />;
        kladná znamená, že výpočet dává větší hmotnost než katalog.
      </p>
    </div>
  );
}
