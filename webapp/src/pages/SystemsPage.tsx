import { lazy, startTransition, Suspense, useEffect, useOptimistic, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import systems from "@/data/target-systems.json";
import { CatalogueTable } from "@/components/ui/CatalogueTable";
import { SectionHeader } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { focusRecord, recordRowId, orbitDecimal } from "@/components/catalogue/records";
import { ReportedOrbitUncertainty } from "@/components/viz/ReportedOrbitUncertainty";
import { useI18n } from "@/lib/i18n/store";
import { ArrowUp } from "lucide-react";

const MassRadiusPanel = lazy(() => import("@/components/viz/MassRadiusPanel"));
const TessLightCurvePanel = lazy(() => import("@/components/viz/TessLightCurvePanel"));

function DeferredBelowFold({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(
    () => typeof window === "undefined" || !("IntersectionObserver" in window),
  );

  useEffect(() => {
    const node = ref.current;
    if (!node || shouldLoad) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { rootMargin: "600px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={ref} data-testid="mass-radius-deferred">
      {shouldLoad ? children : <div className="nm-raised" style={{ height: 320 }} role="status" aria-label={label} />}
    </div>
  );
}

interface SystemRecord {
  id: string;
  host: string;
  P: number;
  Pe: number | [number, number] | null;
  T0: number;
  T0e: number | [number, number] | null;
  Rp: number;
  Mp: number;
  msini?: boolean;
  dep: number | null;
  dur: number | null;
  d: number;
  Teff: number;
  radiusStatus: "measured" | "inferred";
  source: string;
}

const rows = systems as SystemRecord[];

const fmt = (v: number | null, digits: number, missing: string): string => (v === null ? missing : v.toFixed(digits));

const errOf = (e: number | [number, number] | null): string => {
  if (e === null) return "—";
  if (Array.isArray(e)) return `+${e[0]} / ${e[1]}`;
  return `± ${orbitDecimal(e)}`;
};

const radiusMarker = (s: SystemRecord["radiusStatus"], estimated: string): string => (s === "measured" ? "" : ` ${estimated}`);

const sourceCode = (s: string): string =>
  s
    .replace("exoplanets_pscomp.ecsv", "PS")
    .replace("target_citation_ephemeris.ecsv", "EPH")
    .replace("transiting_confirmed.ecsv", "TC")
    .replace("notes/target-systems/03-proxima-centauri.md", "N3");

const maxRp = Math.max(...rows.map((r) => r.Rp));
const minD = Math.min(...rows.map((r) => r.d));
const nearest = rows.find((r) => r.d === minD);
const maxRow = rows.find((r) => r.Rp === maxRp);

export default function SystemsPage() {
  const { t, language } = useI18n();
  const en = language === "en";
  const [params, setParams] = useSearchParams();
  // BrowserRouter defers navigation. Reflect each keypress before the next select change.
  const [requestedId, selectPending] = useOptimistic(params.get("planet"));
  const selected = rows.find(row => row.id === requestedId) ?? rows[0];
  const selectPlanet = (id: string) => {
    const updated = new URLSearchParams(params);
    updated.set("planet", id);
    startTransition(() => {
      selectPending(id);
      setParams(updated, { replace: true, preventScrollReset: true });
    });
  };
  const inspect = (id: string) => {
    selectPlanet(id);
    focusRecord("orbit-record");
  };
  const estimated = t("(odhad)");
  const kpi = [
    { label: t("Planety ve výběru"), value: String(rows.length), unit: "", prov: "derived" as const },
    { label: t("Hvězdy ve výběru"), value: String(new Set(rows.map((r) => r.host)).size), unit: "", prov: "derived" as const },
    { label: t("Nejbližší ve výběru"), value: nearest ? nearest.host : "—", unit: nearest ? `${nearest.d}\u00A0pc` : "", prov: "derived" as const },
    { label: `${t("Největší Rₚ ve výběru")}${radiusMarker(maxRow?.radiusStatus ?? "measured", estimated)}`, value: maxRp.toFixed(2), unit: "R⊕", prov: "derived" as const },
  ];
  return (
    <div className="obs-page systems-index source-ledger">
      <SectionHeader level={1}
        eyebrow={t("KATALOG · LOKÁLNÍ ARCHIV")}
        title={t("Systémy")}
        sub={t("Vybrané hvězdné systémy v okolí Slunce · každé číslo se zdrojem")}
      />

      {requestedId !== null && requestedId !== selected.id && (
        <p className="record-note" role="status">{en
          ? `The linked planet is not in this catalogue. Showing ${selected.id} instead.`
          : `Planeta z odkazu není v tomto katalogu. Zobrazuje se ${selected.id}.`}</p>
      )}

      <div className="obs-kpi-grid systems-tally record-tally">
        {kpi.map((k) => (
          <div key={k.label} className="obs-kpi">
            <div className="obs-kpi-label">{k.label}</div>
            <div className="obs-kpi-value">
              {k.value}
              {k.unit && <span className="obs-kpi-unit">{k.unit}</span>}
            </div>
            <div className="obs-kpi-foot">
              <span className={`obs-badge obs-badge--${k.prov}`}>{k.prov}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="obs-panel orbit-spread">
        <ReportedOrbitUncertainty rows={rows} selected={selected} onSelect={selectPlanet} />
        <section className="radius-register" aria-labelledby="radius-title">
          <h2 className="obs-h2" id="radius-title">{t("Poloměry planet")}</h2>
          <p className="record-note">{en
            ? "Choose a planet to inspect its orbit. Solid bars show transit measurements; stripes mark estimates from mass."
            : "Vyber planetu a prozkoumej její dráhu. Plná výplň značí měření z tranzitu, šrafy odhad z hmotnosti."}</p>
          <ul className="obs-bars" aria-label={t("Srovnání poloměrů planet v jednotkách R⊕")}>
            {rows.map(r => (
              <li key={r.id}>
                <button type="button" className="obs-bar-row" aria-pressed={selected.id === r.id}
                  aria-controls="orbit-record" onClick={() => inspect(r.id)}>
                  <span className="obs-bar-label">
                    <span className="sr-only">{en ? "Inspect radius: " : "Prozkoumat poloměr: "}</span>{r.id}
                  </span>
                  <span className="obs-bar-value">
                    {r.Rp}&nbsp;R⊕<span>{radiusMarker(r.radiusStatus, estimated)}</span>
                  </span>
                  <span className="obs-bar-track" aria-hidden="true">
                    <span className="obs-bar-fill" data-radius={r.radiusStatus} style={{ width: `${(r.Rp / maxRp) * 100}%` }} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="record-table">
        <h2 className="obs-h2">{t("Parametry planet")}</h2>
        <CatalogueTable label={t("Parametry planet")} context={
          <a href="#orbit-record" className="catalogue-current">
            <ArrowUp size={16} aria-hidden="true" /> {selected.id}
            <span className="sr-only">{en ? "Orbit and source" : "Dráha a zdroj"}</span>
          </a>
        }>
          <table className="obs-table">
            <caption className="sr-only">{t("Reálné katalogové parametry vybraných exoplanet")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("Planeta")}</th>
                <th scope="col">{t("Hostitel")}</th>
                <th scope="col"><MathFormula tex="P\,[\mathrm{d}]" /></th>
                <th scope="col"><MathFormula tex="T_0\,[\mathrm{BJD}]" /></th>
                <th scope="col"><MathFormula tex="R_p\,[R_{\oplus}]" /></th>
                <th scope="col"><MathFormula tex="M_p\,[M_{\oplus}]" /></th>
                <th scope="col"><MathFormula tex="\delta\,[\%]" /></th>
                <th scope="col"><MathFormula tex="d\,[\mathrm{pc}]" /></th>
                <th scope="col"><MathFormula tex="T_{\mathrm{eff}}\,[K]" /></th>
                <th scope="col">{t("Zdroj")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    <button id={recordRowId("planet", r.id)} type="button" className="obs-row-btn"
                      aria-pressed={r.id === selected.id} aria-controls="orbit-record" onClick={() => inspect(r.id)}>{r.id}</button>
                  </th>
                  <td>{r.host}</td>
                  <td>
                    {orbitDecimal(r.P)} <span className="obs-muted">{errOf(r.Pe)}</span>
                  </td>
                  <td>
                    {orbitDecimal(r.T0)} <span className="obs-muted">{errOf(r.T0e)}</span>
                  </td>
                  <td>
                    {r.Rp.toFixed(3)} <span className="obs-muted">{radiusMarker(r.radiusStatus, estimated)}</span>
                  </td>
                  <td>{r.Mp.toFixed(3)}{r.msini ? <span className="obs-muted"> m sin i</span> : null}</td>
                  <td>{fmt(r.dep, 4, t("nevydáno"))}</td>
                  <td>{orbitDecimal(r.d)}</td>
                  <td>{r.Teff.toFixed(0)}</td>
                  <td className="obs-source-cell">{sourceCode(r.source)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CatalogueTable>
        <div className="record-key" style={{ overflowWrap: "anywhere" }}>
          <div>
            <h3>{en ? "How to read the values" : "Jak číst hodnoty"}</h3>
            <p>{en
              ? "“Not issued” means the archive gives no transit depth, never zero. A dash means no quoted uncertainty. Estimated radii come from mass; the other radii are measured by transit."
              : "„Nevydáno“ znamená, že hloubka tranzitu v archivu chybí, nikdy nula. Pomlčka označuje neuvedenou chybu. Odhad poloměru vychází z hmotnosti, ostatní poloměry jsou změřené z tranzitu."}</p>
            <p><MathFormula tex="m\sin i" />{en
              ? " is a lower bound for Proxima Cen b and GJ 887 b/c from radial velocities. No mass method is specified here for the other planets."
              : " je dolní mez hmotnosti z radiálních rychlostí u Proximy Cen b a GJ 887 b/c. U ostatních planet výřez metodu určení hmotnosti neuvádí."}</p>
          </div>
          <div>
            <h3>{en ? "Source key" : "Zkratky zdrojů"}</h3>
            <dl>{[
              ["PS", "exoplanets_pscomp.ecsv"], ["EPH", "target_citation_ephemeris.ecsv"],
              ["TC", "transiting_confirmed.ecsv"], ["N3", "notes/target-systems/03-proxima-centauri.md"],
            ].map(([label, file]) => <div key={label}><dt>{label}</dt><dd><code>{file}</code></dd></div>)}</dl>
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="nm-raised" style={{ height: 320 }} role="status" aria-label={t("Načítání světelné křivky")} />}>
        <TessLightCurvePanel />
      </Suspense>

      <DeferredBelowFold label={t("Načítání diagramu")}>
        <Suspense fallback={<div className="nm-raised" style={{ height: 320 }} role="status" aria-label={t("Načítání diagramu")} />}>
          <MassRadiusPanel />
        </Suspense>
      </DeferredBelowFold>

      <p className="obs-source">
        {en ? "Catalogue: local PSCompPars snapshot and target ephemerides. Transit depth is the archived pl_trandep, not a depth inferred from radii."
          : "Katalog: místní výřez PSCompPars a efemeridy cílů. Hloubka je archivní údaj pl_trandep, nikoli výpočet z poloměrů."}
      </p>
    </div>
  );
}
