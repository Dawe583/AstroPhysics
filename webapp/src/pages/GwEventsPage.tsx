import { useMemo, useState } from "react";
import raw from "@/data/gw-events.json";
import { deriveGw, type DerivedGw, type GwEvent } from "@/lib/astro/gwCatalog";
import { SectionHeader } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";

const events = (raw as GwEvent[]).map(deriveGw);

const cs = new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 2 });

type SortKey = "id" | "m1" | "m2" | "totalMass" | "snr" | "dl" | "z";

const COLUMNS: { key: SortKey; label: string; tex?: string }[] = [
  { key: "id", label: "Událost" },
  { key: "m1", label: "m1", tex: "m_1\\,[M_\\odot]" },
  { key: "m2", label: "m2", tex: "m_2\\,[M_\\odot]" },
  { key: "totalMass", label: "M", tex: "M\\,[M_\\odot]" },
  { key: "snr", label: "SNR" },
  { key: "dl", label: "D_L", tex: "D_L\\,[\\mathrm{Mpc}]" },
  { key: "z", label: "z", tex: "z" },
];

function value(row: DerivedGw, key: SortKey): number | string {
  return row[key];
}

export default function GwEventsPage() {
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "id", dir: 1 });
  const [selectedId, setSelectedId] = useState(events[0].id);

  const rows = useMemo(() => {
    const copy = [...events];
    copy.sort((a, b) => {
      const va = value(a, sort.key);
      const vb = value(b, sort.key);
      if (typeof va === "string" || typeof vb === "string") return String(va).localeCompare(String(vb), "cs") * sort.dir;
      return (va - vb) * sort.dir;
    });
    return copy;
  }, [sort]);

  const selected = events.find((e) => e.id === selectedId) ?? events[0];

  const toggle = (key: SortKey) => {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === 1 ? -1 : 1 } : { key, dir: 1 }));
  };

  return (
    <div className="obs-page">
      <SectionHeader
        level={1}
        eyebrow="KATALOG · GWTC SUBSET"
        title="Gravitační vlny"
        sub="17 událostí z GWTC · kompaktní objekty · M, m_c (výpočet), odchylka a třída odvozené, ostatní sloupce z katalogu"
      />

      <div className="ap-table-scroll" tabIndex={0} role="region" aria-label="Gravitační vlny">
        <table className="obs-table">
          <caption>Detekce gravitačních vln: hmotnosti, poměr hmot, chirp mass a SNR. Kliknutím na hlavičku řadíš.</caption>
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={sort.key === col.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
                >
                  <button type="button" className="obs-sort-btn" onClick={() => toggle(col.key)} aria-label={`Řadit podle ${col.label}`}>
                    {col.tex ? <MathFormula tex={col.tex} /> : col.label}
                    {sort.key === col.key ? (sort.dir === 1 ? " ↑" : " ↓") : ""}
                  </button>
                </th>
              ))}
              <th scope="col"><MathFormula tex="m_c" /> katalog</th>
              <th scope="col"><MathFormula tex="m_c" /> výpočet</th>
              <th scope="col">Odchylka</th>
              <th scope="col">Třída</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} aria-selected={row.id === selectedId}>
                <th scope="row">
                  <button type="button" className="obs-row-btn" onClick={() => setSelectedId(row.id)} aria-pressed={row.id === selectedId}>
                    {row.id}
                  </button>
                </th>
                <td>{cs.format(row.m1)}</td>
                <td>{cs.format(row.m2)}</td>
                <td>{cs.format(row.totalMass)}</td>
                <td>{cs.format(row.snr)}</td>
                <td>{cs.format(row.dl)}</td>
                <td>{cs.format(row.z)}</td>
                <td>{cs.format(row.mc)}</td>
                <td>{cs.format(row.chirpCalculated)}</td>
                <td>{cs.format(row.chirpDeviationPct)} %</td>
                <td>{row.gwClass}{row.class_src === "ambiguous" && <span className="obs-muted"> (nejistá)</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="obs-panel" style={{ padding: 20 }} aria-live="polite" aria-label={`Detail události ${selected.id}`}>
        <h2 className="obs-h2">{selected.id} · {selected.date} · {selected.cat}</h2>
        <div className="obs-kpi-grid">
          <div className="obs-kpi">
            <div className="obs-kpi-label">Chirp mass (katalog)</div>
            <div className="obs-kpi-value">{cs.format(selected.mc)} <span className="obs-kpi-unit">M☉</span></div>
            <div className="obs-kpi-foot"><span className="obs-badge obs-badge--quoted">quoted</span></div>
          </div>
          <div className="obs-kpi">
            <div className="obs-kpi-label">Chirp mass (vypočteno)</div>
            <div className="obs-kpi-value">{cs.format(selected.chirpCalculated)} <span className="obs-kpi-unit">M☉</span></div>
            <div className="obs-kpi-foot"><span className="obs-badge obs-badge--derived">derived</span></div>
          </div>
          <div className="obs-kpi">
            <div className="obs-kpi-label">Poměr hmot q = m₂/m₁</div>
            <div className="obs-kpi-value">{cs.format(selected.massRatio)}</div>
            <div className="obs-kpi-foot"><span className="obs-badge obs-badge--derived">derived</span></div>
          </div>
          <div className="obs-kpi">
            <div className="obs-kpi-label">Zbytek po srážce</div>
            <div className="obs-kpi-value">{selected.remnantMass == null ? "nevydáno" : `${cs.format(selected.remnantMass)} M☉`}</div>
            <div className="obs-kpi-foot"><span className="obs-badge obs-badge--quoted">quoted</span></div>
          </div>
        </div>
        <p className="obs-caption">{selected.note}</p>
        {selected.class_src === "ambiguous" && (
          <p className="obs-caption">
            Klasifikace této události je nejistá: odvozená třída {selected.gwClass} vychází z řezu
            hranicí 3 M☉, nikoli z měření složení.
          </p>
        )}
        {selected.remnantExceedsTotal && (
          <p className="obs-caption">
            Katalogové mf ({cs.format(selected.remnantMass ?? 0)} M☉) převyšuje součet m₁ + m₂ ({cs.format(selected.totalMass)} M☉), proto se vyzářená hmotnost nepočítá.
            {selected.gwClass === "BNS" && " U této BNS události mf není hmotnost černé díry po srážce."}
          </p>
        )}
        <p className="obs-caption">
          FAR: {selected.far == null ? "nevydáno" : selected.far.toExponential(2)} yr⁻¹ · p_astro: {selected.pastro == null ? "nevydáno" : cs.format(selected.pastro)}
          {selected.radiatedMass != null && ` · vyzářeno ${cs.format(selected.radiatedMass)} M☉`}
        </p>
      </section>

      <p className="obs-source">
        Data: astro-studio gw-events.js (GWTC subset, 17 událostí). Odchylka = 100·(m_c,výpočet/m_c,katalog − 1);
        kladná znamená, že výpočet dává větší hmotnost než katalog.
      </p>
    </div>
  );
}
