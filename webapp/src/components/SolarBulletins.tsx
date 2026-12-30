import { useEffect, useState } from "react";
type Bulletin = { issue_datetime: string; message: string };
export function SolarBulletins({ en }: { en: boolean }) {
  const [rows, set] = useState<Bulletin[]>();
  const [open, toggle] = useState(false);
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    async function load() {
      try {
        const res = await fetch(
          "https://services.swpc.noaa.gov/products/alerts.json",
          { signal: ctrl.signal },
        );
        if (!res.ok) throw Error();
        const data: Bulletin[] = await res.json();
        const list = data
          .filter(
            (r) =>
              typeof r.message === "string" &&
              typeof r.issue_datetime === "string",
          )
          .sort((a, b) => b.issue_datetime.localeCompare(a.issue_datetime))
          .slice(0, 6);
        if (!ctrl.signal.aborted) set(list);
      } catch {
        if (!ctrl.signal.aborted) set([]);
      }
    }
    void load();
    const timer = setInterval(load, 300000);
    return () => {
      ctrl.abort();
      clearInterval(timer);
    };
  }, [open]);
  return (
    <details
      className="solar-reports"
      onToggle={(e) => toggle(e.currentTarget.open)}
    >
      <summary>
        NOAA SWPC ·{" "}
        {en
          ? "Recent space weather bulletins"
          : "Poslední hlášení o kosmickém počasí"}
      </summary>
      <p>
        {en
          ? "Issue times in UTC. Some warnings may have expired."
          : "Čas vydání v UTC. Upozornění už nemusí platit."}
      </p>
      {!rows
        ? "…"
        : !rows.length
          ? en
            ? "No reports available"
            : "Hlášení nejsou dostupná"
          : rows.map((r, i) => (
              <details key={r.issue_datetime + i}>
                <summary>
                  {r.issue_datetime} · {r.message.split("\n")[0]}
                </summary>
                <pre>{r.message}</pre>
              </details>
            ))}
    </details>
  );
}
