import { useEffect, useState } from "react";
type Pass = { name: string; date: string; au: number; speed: number };
export function Approaches({ en }: { en: boolean }) {
  const [rows, set] = useState<Pass[] | null>();
  const [open, toggle] = useState(false);
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    fetch("/api/approaches", { signal: ctrl.signal })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const list = await res.json();
        if (!Array.isArray(list)) throw Error();
        if (!ctrl.signal.aborted) set(list);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) set(null);
      });
    return () => ctrl.abort();
  }, [open]);
  return (
    <details
      className="solar-reports"
      onToggle={(e) => toggle(e.currentTarget.open)}
    >
      <summary>
        NASA JPL · {en ? "Earth approaches" : "Průlety kolem Země"}
      </summary>
      <p>
        {en
          ? "Up to 12 approaches within 0.05 AU over 30 days. Times in TDB."
          : "Nejvýše 12 průletů do 0,05 AU za 30 dní. Časy ve stupnici TDB."}
      </p>
      {rows === undefined
        ? "…"
        : rows === null
          ? en
            ? "Source unavailable"
            : "Zdroj nedostupný"
          : !rows.length
            ? en
              ? "No entries"
              : "Bez záznamů"
            : rows.map((row) => (
                <article key={row.name + row.date} className="mission-row">
                  <strong>{row.name}</strong>
                  <span>{row.date}</span>
                  <span>
                    {Math.round(row.au * 149597870.7).toLocaleString(
                      en ? "en" : "cs",
                    )}{" "}
                    km · {row.speed.toFixed(2)} km/s
                  </span>
                </article>
              ))}
      <a href="https://cneos.jpl.nasa.gov/ca/">JPL CNEOS ↗</a>
    </details>
  );
}
