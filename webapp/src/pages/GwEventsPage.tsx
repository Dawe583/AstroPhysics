import { startTransition, useMemo, useOptimistic, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { GwRecord } from "@/components/catalogue/GwRecord";
import { focusRecord, recordRowId } from "@/components/catalogue/records";
import raw from "@/data/gw-events.json";
import { deriveGw, type DerivedGw, type GwEvent } from "@/lib/astro/gwCatalog";
import { CatalogueTable } from "@/components/ui/CatalogueTable";
import { SectionHeader } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const events = (raw as GwEvent[]).map(deriveGw);

type SortKey = "id" | "m1" | "m2" | "totalMass" | "snr" | "dl" | "z";

const COLUMNS: { key: SortKey; label: string; spoken: string; tex?: string }[] = [
  { key: "id", label: "Událost", spoken: "událost" },
  { key: "m1", label: "m1 [M⊙]", spoken: "primární hmotnost ve slunečních hmotnostech", tex: "m_1\\,[M_\\odot]" },
  { key: "m2", label: "m2 [M⊙]", spoken: "sekundární hmotnost ve slunečních hmotnostech", tex: "m_2\\,[M_\\odot]" },
  { key: "totalMass", label: "M [M⊙]", spoken: "celková hmotnost ve slunečních hmotnostech", tex: "M\\,[M_\\odot]" },
  { key: "snr", label: "SNR", spoken: "poměr signálu k šumu" },
  { key: "dl", label: "DL [Mpc]", spoken: "zářivá vzdálenost v megaparsekech", tex: "D_L\\,[\\mathrm{Mpc}]" },
  { key: "z", label: "z", spoken: "rudý posuv", tex: "z" },
];

function value(row: DerivedGw, key: SortKey): number | string {
  return row[key];
}

function eventName(id: string) {
  const split = id.indexOf("_");
  return split < 0 ? id : <>{id.slice(0, split)}<wbr />{id.slice(split)}</>;
}

export default function GwEventsPage() {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "id", dir: 1 });
  const [params, setParams] = useSearchParams();
  // BrowserRouter defers navigation. Reflect each keypress before the next select change.
  const [requestedId, selectPending] = useOptimistic(params.get("event"));
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const localeTag = localeTagFor(language);
  const en = language === "en";
  const nf = new Intl.NumberFormat(localeTag, { maximumFractionDigits: 3 });

  const { key: sortKey, dir: direction } = sort;
  const rows = useMemo(() => {
    const locale = localeTagFor(language);
    const copy = [...events];
    copy.sort((a, b) => {
      const va = value(a, sortKey);
      const vb = value(b, sortKey);
      if (typeof va === "string" || typeof vb === "string") return String(va).localeCompare(String(vb), locale) * direction;
      return (va - vb) * direction;
    });
    return copy;
  }, [sortKey, direction, language]);

  const selected = events.find((e) => e.id === requestedId) ?? events[0];
  const unknownEvent = requestedId !== null && requestedId !== selected.id;
  const selectEvent = (id: string) => {
    const updated = new URLSearchParams(params);
    updated.set("event", id);
    startTransition(() => {
      selectPending(id);
      setParams(updated, { replace: true, preventScrollReset: true });
    });
  };

  const toggle = (key: SortKey) => {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === 1 ? -1 : 1 } : { key, dir: 1 }));
  };

  return (
    <div className="obs-page source-ledger gw-ledger">
      <SectionHeader
        level={1}
        eyebrow={t("Katalog kompaktních objektů · GWTC")}
        title={t("Gravitační vlny")}
        sub={t("U {count} detekcí porovnej katalogové odhady s výpočtem ze složek dvojhvězdy. Výběrem události zobrazíš i nejistoty odhadu.", { count: String(events.length) })}
      />

      <GwRecord rows={rows} selected={selected} unknownEvent={unknownEvent} onSelect={selectEvent} />

      <details className="obs-method">
        <summary>{en ? "How does the increasing signal frequency reveal the binary mass?" : "Co prozradí zrychlování signálu o hmotnosti dvojice?"}</summary>
        <p>{en
          ? "The gravitational-wave frequency increases as the two bodies spiral together. For point masses in a nearly circular orbit, this combination sets the leading-order frequency evolution:"
          : "V rané fázi spirálového přibližování roste frekvence gravitační vlny. Pro téměř kruhovou dráhu dvou bodových těles její růst v nejnižším řádu určuje tato kombinace hmotností:"}</p>
        <MathFormula display tex="\mathcal M=\frac{(m_1m_2)^{3/5}}{(m_1+m_2)^{1/5}}" label={en ? "Chirp mass from the two component masses" : "Chirpová hmotnost ze složek dvojice"} />
        <p>{en ? "The signal gives the redshifted value " : "V signálu měříme rudým posuvem zvětšenou hodnotu "}
          <MathFormula tex={en ? "\\mathcal M_{\\mathrm{det}}=(1+z)\\mathcal M_{\\mathrm{source}}" : "\\mathcal M_{\\mathrm{det}}=(1+z)\\mathcal M_{\\mathrm{zdroj}}"} />.
          {" "}{en
            ? "The table compares masses in the same frame. Substituting catalogue medians does not generally recover the median of a derived quantity. The percentage difference does not measure significance."
            : "Tabulka naopak porovnává hmotnosti ve stejné soustavě. Dosazením katalogových mediánů nemusí vyjít medián rozdělení odvozené veličiny; procentní rozdíl není významnost neshody."}</p>
        <a className="obs-link" href="https://arxiv.org/abs/1608.01940">{en ? "LIGO and Virgo: the physics of GW150914" : "LIGO a Virgo: fyzika signálu GW150914"}</a>
      </details>

      <section className="record-table">
        <h2 className="obs-h2">{en ? "Compare all events" : "Porovnat všechny události"}</h2>
        <CatalogueTable label={t("Gravitační vlny")}
          context={<a href="#gw-detail" className="catalogue-current"><ArrowUp size={16} aria-hidden="true" /> {selected.id}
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
                    <button type="button" className="obs-sort-btn" onClick={() => toggle(col.key)}
                      aria-label={(col.key === "id" ? "" : col.label + " · ") + t("Řadit podle: {name}", { name: t(col.spoken) })}>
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
                    <button type="button" className="obs-row-btn" id={recordRowId("event", row.id)}
                      aria-pressed={row.id === selected.id} aria-controls="gw-detail"
                      onClick={() => { selectEvent(row.id); focusRecord("gw-detail"); }}>
                      {eventName(row.id)}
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
        <p className="record-note">
          {en ? "Data: astro-studio gw-events.js, a GWTC subset. Percentage deviation: " : "Data: astro-studio gw-events.js (výběr GWTC). Odchylka v procentech: "}
          <MathFormula tex={en ? "100\\left(\\mathcal M_{\\mathrm{calc}}/\\mathcal M_{\\mathrm{cat}}-1\\right)" : "100\\left(\\mathcal M_{\\text{calc}}/\\mathcal M_{\\mathrm{katalog}}-1\\right)"} />.
          {" "}{en ? "A positive value means the component-based estimate is larger than the catalogue value."
            : "Kladná hodnota znamená, že výpočet dává větší hmotnost než katalog."}
        </p>
      </section>
    </div>
  );
}
