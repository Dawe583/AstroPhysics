import { useState } from "react";

type Planet = {
  pl_name: string;
  hostname: string;
  pl_orbper: number | null;
  pl_rade: number | null;
  disc_year: number | null;
  rowupdate: string;
};
type Feed = { rows: Planet[]; source: string; fetched: string };

export function PlanetFeed({ en, append }: { en: boolean; append: (value: string) => void }) {
  const [feed, set] = useState<Feed>();
  const [state, report] = useState<"idle" | "loading" | "failed">("idle");
  const [query, search] = useState("");
  async function load() {
    report("loading");
    try {
      const response = await fetch("/api/planets", { signal: AbortSignal.timeout(24000) });
      if (!response.ok) throw Error();
      const data: Feed = await response.json();
      if (!Array.isArray(data.rows)) throw Error();
      set(data);
      report("idle");
    } catch {
      report("failed");
    }
  }
  const matches = feed?.rows.filter(p =>
    (p.pl_name + " " + p.hostname).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <details className="planet-feed">
      <summary>NASA Exoplanet Archive</summary>
      <p>{en ? "40 recently revised records · default solutions" : "40 nedávno upravených záznamů · výchozí řešení"}</p>
      <div className="work-actions">
        <button disabled={state === "loading"} onClick={load}>
          {state === "loading" ? "…" : en ? "Fetch catalog" : "Načíst katalog"}
        </button>
        {feed && <a href={feed.source} target="_blank" rel="noreferrer">TAP ↗</a>}
      </div>
      {state === "failed" && <p role="alert">{en ? "Update failed. Try again." : "Aktualizace selhala. Zkus to znovu."}</p>}
      {feed && matches && <>
        <small>{en ? "Retrieved" : "Načteno"} · {feed.fetched}</small>
        <label>{en ? "Filter by planet or star" : "Filtrovat podle planety nebo hvězdy"}
          <input type="search" value={query} onChange={e => search(e.target.value)} />
        </label>
        <small role="status">{matches.length} / {feed.rows.length}</small>
        <div className="planet-results">
          {matches.map(p => {
            const values = [
              (en ? "Discovery" : "Objev") + " " + (p.disc_year ?? "—"),
              "P = " + (p.pl_orbper ?? "—") + " d",
              "R = " + (p.pl_rade ?? "—") + " R⊕",
            ].join(" · ");
            return <article key={p.pl_name}>
              <strong>{p.pl_name}</strong> · {p.rowupdate}
              <p>{values}</p>
              <div className="work-actions">
                <button onClick={() => append([p.pl_name, values, "NASA Exoplanet Archive · PS · " + p.rowupdate, feed.source, feed.fetched].join("\n"))}>
                  {en ? "Insert record" : "Vložit záznam"} ↘
                </button>
              </div>
            </article>;
          })}
        </div>
      </>}
    </details>
  );
}
