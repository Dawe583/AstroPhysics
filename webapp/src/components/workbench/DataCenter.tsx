import { PlanetFeed } from "./PlanetFeed";
import { useEffect, useState } from "react";
import { samples, sources, type Metric } from "@/lib/spaceFeed";
import snapshot from "@/data/space-snapshot.json";
import { Link } from "react-router-dom";
const labels = {
  kp: ["Geomagnetická aktivita", "Geomagnetic activity", "Kp"],
  wind: ["Sluneční vítr", "Solar wind", "km/s"],
  x: ["Rentgenový tok", "X-ray flux", "W/m²"],
  p: ["Protony ≥10 MeV", "Protons ≥10 MeV", "pfu"],
};
const utc = (n: number) =>
  new Date(n).toISOString().slice(0, 19).replace("T", " ") + " UTC";
function Channel({
  id,
  en,
  append,
}: {
  id: Metric;
  en: boolean;
  append: (s: string) => void;
}) {
  const [attempt, refresh] = useState(0);
  const [data, set] = useState(() => ({
    readings: samples(id, id === "wind" ? [] : snapshot[id]),
    checked: 0,
    ok: false,
  }));
  const [loading, wait] = useState(true);
  const [pos, select] = useState(-1);
  useEffect(() => {
    let alive = true;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 15000);
    wait(true);
    fetch(sources[id], { signal: ctrl.signal, referrerPolicy: "no-referrer" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const readings = samples(id, await r.json());
        if (!readings.length) throw Error();
        if (alive) {
          select(-1);
          set({ readings, checked: Date.now(), ok: true });
        }
      })
      .catch(() => {
        if (alive) set((prev) => ({ ...prev, ok: false }));
      })
      .finally(() => {
        clearTimeout(timeout);
        if (alive) wait(false);
      });
    return () => {
      alive = false;
      clearTimeout(timeout);
      ctrl.abort();
    };
  }, [attempt, id]);
  const rows = data.readings;
  const max = Math.max(...rows.map((r) => r.value)),
    min = Math.min(...rows.map((r) => r.value));
  const index = pos === -1 ? rows.length - 1 : pos;
  const row = rows[index];
  const x = (i: number) => 10 + (480 * i) / Math.max(1, rows.length - 1);
  const y = (v: number) =>
    max === min ? 70 : 130 - (120 * (v - min)) / (max - min);
  const name = labels[id][en ? 1 : 0],
    unit = labels[id][2];
  const source = data.ok
    ? "NOAA SWPC"
    : en
      ? "NOAA SWPC · archive"
      : "NOAA SWPC · archiv";
  function download() {
    const csv = [
      "utc," + id + " (" + unit + ")",
      ...rows.map((r) => new Date(r.time).toISOString() + "," + r.value),
    ].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "NOAA-" + id + "-" + rows.at(-1)!.time + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  return (
    <div className="work-tool">
      <div className="work-actions">
        <a href={sources[id]} target="_blank" rel="noreferrer">
          {source} ↗
        </a>
        <button disabled={loading} onClick={() => refresh(attempt + 1)}>
          {loading ? "…" : en ? "Refresh" : "Obnovit"}
        </button>
      </div>
      {!loading && !data.ok && (
        <p role="status">{en ? "Source unavailable" : "Zdroj nedostupný"}</p>
      )}
      {row && (
        <>
          <div className="work-result">
            <small>{name}</small>
            <output>
              {Number(row.value.toPrecision(5))} {unit}
            </output>
            <svg role="img" aria-label={name} viewBox="0 0 500 140">
              <path
                d="M10 10H490M10 70H490M10 130H490"
                stroke="#bfd6ff44"
                strokeDasharray="3 5"
              />
              <polyline
                stroke="#83efe4"
                fill="none"
                strokeWidth="2"
                points={rows.map((r, i) => x(i) + "," + y(r.value)).join(" ")}
              />
              <circle r="6" cx={x(index)} cy={y(row.value)} fill="#ffbe78" />
            </svg>
            <input
              type="range"
              min="0"
              max={rows.length - 1}
              value={index}
              aria-label={en ? "Measurement" : "Měření"}
              onChange={(e) => select(+e.target.value)}
            />
            <small>
              {en ? "Measured" : "Měření"} · {utc(row.time)}
            </small>
          </div>
          <small>
            {index + 1} / {rows.length} ·{" "}
            {en ? "Sample order" : "Pořadí vzorku"}
            {data.checked > 0 && (
              <>
                <br />
                {en ? "Loaded" : "Načteno"} · {utc(data.checked)}
              </>
            )}
          </small>
          <div className="work-actions">
            <button
              onClick={() =>
                append(
                  [
                    source,
                    name + " · " + row.value + " " + unit,
                    utc(row.time),
                    sources[id],
                  ].join("\n"),
                )
              }
            >
              {en ? "Insert sample" : "Vložit měření"} ↘
            </button>
            <button onClick={download}>CSV ↓</button>
          </div>
        </>
      )}
    </div>
  );
}
export function DataCenter({
  en,
  append,
}: {
  en: boolean;
  append: (s: string) => void;
}) {
  const [id, choose] = useState<Metric>("wind");
  return (
    <div className="work-tool">
      <div className="work-actions">
        {(Object.keys(labels) as Metric[]).map((k) => (
          <button key={k} aria-pressed={id === k} onClick={() => choose(k)}>
            {labels[k][en ? 1 : 0]}
          </button>
        ))}
      </div>
      <Channel key={id} id={id} en={en} append={append} />
      <PlanetFeed en={en} append={append} />
      <div className="work-actions">
        <Link to="/mission-control">CelesTrak ↗</Link>
        <Link to="/signals">TESS / NASA ↗</Link>
        <Link to="/research?tab=radar">Radar ↗</Link>
      </div>
    </div>
  );
}
