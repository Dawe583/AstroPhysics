import { LocalView } from "@/components/fleet/LocalView";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n/store";
import { SaveFinding } from "@/components/SaveFinding";
import { Globe } from "@/components/fleet/Globe";
import { groups, type Satellite, type Frame } from "@/components/fleet/types";
import "@/styles/fleet.css";

type Catalog = { items: Satellite[]; archive: boolean; base: number };
const utc = (n: number) =>
  new Date(n).toISOString().slice(0, 19).replace("T", " ") + " UTC";
export default function MissionControl() {
  const en = useI18n((s) => s.language === "en");
  const [catalog, load] = useState<Catalog>(),
    [frame, display] = useState<Frame>();
  const [failed, fail] = useState(false),
    [revision, reload] = useState(0);
  const [id, pick] = useState(
      () => new URLSearchParams(location.search).get("norad") || "25544",
    ),
    [offset, shift] = useState(0);
  const [group, filter] = useState("all"),
    [query, search] = useState("");
  const [limit, more] = useState(30);
  const worker = useRef<Worker | null>(null);
  useEffect(() => {
    load(undefined);
    display(undefined);
    fail(false);
    const w = new Worker(
      new URL("../components/fleet/fleet.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.current = w;
    w.onmessage = (e) => {
      if (e.data.failed) fail(true);
      else if (e.data.items) load(e.data);
      else display(e.data);
    };
    w.onerror = () => fail(true);
    const timer = setTimeout(() => reload((v) => v + 1), 7200000);
    return () => {
      clearTimeout(timer);
      w.terminate();
    };
  }, [revision]);
  const target = catalog?.items.find((s) => s.id === id) ?? catalog?.items[0];
  useEffect(() => {
    if (!catalog || !target) return;
    const send = () => {
      if (!document.hidden)
        worker.current?.postMessage({ id: target.id, offset });
    };
    const first = setTimeout(send, 100);
    document.addEventListener("visibilitychange", send);
    const timer = setInterval(send, 5000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", send);
    };
  }, [catalog, target, offset]);
  const indices = useMemo(() => {
    if (!catalog) return [];
    const q = query.toUpperCase().trim();
    return catalog.items.flatMap((s, i) =>
      (group === "all" || s.group === group) &&
      (!q ||
        s.id.includes(q) ||
        s.name.toUpperCase().includes(q) ||
        (s.id === "20580" && "HUBBLE".includes(q)))
        ? [i]
        : [],
    );
  }, [catalog, query, group]);
  const labels = en
    ? ["All", "Stations", "Science", "Navigation", "Starlink", "Weather", "Other"]
    : ["Vše", "Stanice", "Věda", "Navigace", "Starlink", "Počasí", "Ostatní"];
  if (failed || !catalog || !target || !frame)
    return (
      <section className="fleet">
        <h1>Mission Control</h1>
        <p role="status">
          {failed
            ? en
              ? "Catalog unavailable"
              : "Katalog nedostupný"
            : en
              ? "Computing orbits…"
              : "Počítám dráhy…"}
        </p>
        <button onClick={() => reload((v) => v + 1)}>
          {en ? "Retry" : "Načíst znovu"}
        </button>
      </section>
    );
  const ready = frame.id === target.id && frame.speed > 0;
  const count = indices.reduce(
    (n, i) =>
      n +
      Number(
        Boolean(
          frame.xyz[3 * i] || frame.xyz[3 * i + 1] || frame.xyz[3 * i + 2],
        ),
      ),
    0,
  );
  // Two-body approximation from mean motion, heights above mean Earth radius.
  const axis = Math.cbrt(398600.4418 * (target.period * 60 / (2 * Math.PI)) ** 2);
  const details = [
    [en ? "Altitude" : "Výška", frame.height.toFixed(1) + " km"],
    [en ? "Speed" : "Rychlost", frame.speed.toFixed(2) + " km/s"],
    [en ? "Latitude" : "Šířka", frame.lat.toFixed(2) + "°"],
    [en ? "Longitude" : "Délka", frame.lon.toFixed(2) + "°"],
    [en ? "Period" : "Perioda", target.period.toFixed(1) + " min"],
    [en ? "Inclination" : "Sklon", target.inclination.toFixed(2) + "°"],
    [en ? "Eccentricity" : "Excentricita", target.eccentricity.toFixed(5)],
    [en ? "Perigee ≈" : "Perigeum ≈", Math.round(axis * (1 - target.eccentricity) - 6371) + " km"],
    [en ? "Apogee ≈" : "Apogeum ≈", Math.round(axis * (1 + target.eccentricity) - 6371) + " km"],
    ...(frame.track.some(Boolean) ? [[
      en ? "Shadow per orbit ≈" : "Stín za oběh ≈",
      (frame.shadow.slice(0, 180).reduce((sum, n) => sum + n, 0) * target.period / 180).toFixed(1) + " min",
    ]] : []),
    ["NORAD", target.id],
  ];
  return (
    <section className="fleet">
      <header>
        <div>
          <small>CELESTRAK　 /　 SGP4</small>
          <h1>Mission Control</h1>
        </div>
        <Link to="/connections">{en?"Knowledge map":"Mapa znalostí"} ↗</Link>
        <Link to="/signals">
          {en ? "Telescope archive" : "Archiv dalekohledů"} ↗
        </Link>
      </header>
      <div className="fleet-tabs">
        {groups.map((g, i) => (
          <button
            key={g}
            aria-pressed={group === g}
            onClick={() => {
              filter(g);
              more(30);
            }}
          >
            {labels[i]}
          </button>
        ))}
      </div>
      <div className="fleet-grid">
        <div className="fleet-view">
          <div className="fleet-map">
            <Globe
              frame={frame}
              rows={catalog.items}
              indices={indices}
              pick={pick}
              en={en}
            />
            <div className="fleet-stamp">
              <b>
                {catalog.archive
                  ? en
                    ? "ARCHIVE"
                    : "ARCHIV"
                  : offset
                    ? en
                      ? "SIMULATION"
                      : "SIMULACE"
                    : en
                      ? "NOW · MODEL"
                      : "TEĎ · MODEL"}
              </b>
              <br />
              {utc(frame.time)}
            </div>
            <div className="fleet-count">
              {count.toLocaleString()} / {catalog.items.length.toLocaleString()}
            </div>
          </div>
          <div className="fleet-clock">
            <button onClick={() => shift(0)}>
              {catalog.archive ? "0 min" : en ? "Now" : "Teď"}
            </button>
            <input
              type="range"
              min={-180}
              max={180}
              value={offset}
              aria-label={
                en ? "Time offset in minutes" : "Časový posun v minutách"
              }
              onChange={(e) => shift(+e.target.value)}
            />
            <output>
              {offset > 0 ? "+" : ""}
              {offset} min
            </output>
          </div>
          <small>
            {en
              ? "Rotate by dragging, pinch to zoom. One orbit relative to Earth · gold in sunlight, violet in Earth’s shadow (cylindrical model)."
              : "Táhni pro otočení, přibližuj dvěma prsty. Jeden oběh vůči Zemi · zlatá na slunci, fialová ve stínu Země (válcový model)."}
          </small>
        </div>
        <aside>
          <small>
            {en ? "Selected target" : "Vybraný objekt"} · {target.group}
          </small>
          <h2>{target.name}</h2>
          {ready ? (
            <>
              <dl>
                {details.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <LocalView frame={frame} en={en} target={target} worker={worker.current} archive={catalog.archive} offset={offset} />
              <SaveFinding
                title={target.name + " · " + utc(frame.time)}
                tag="SGP4"
                body={[
                  "CelesTrak GP · SGP4",
                  window.location.origin +
                    "/mission-control?norad=" +
                    target.id,
                  catalog.archive ? "Archive" : "Model",
                  "Epoch " + utc(target.epoch),
                  ...details.map((row) => row.join(" ")),
                ].join("\n")}
              />
            </>
          ) : (
            <p>
              {frame.id !== target.id
                ? "…"
                : en
                  ? "Position unavailable"
                  : "Poloha nedostupná"}
            </p>
          )}
          <small>
            {en ? "Element epoch" : "Epocha prvků"}
            <br />
            {utc(target.epoch)}
          </small>
          <div className="fleet-tabs">
            {[
              ["25544", "ISS"],
              ["20580", "Hubble"],
              ["48274", "Tiangong"],
            ].map(([key, title]) => (
              <button
                key={key}
                disabled={!catalog.items.some((s) => s.id === key)}
                onClick={() => pick(key)}
              >
                {title}
              </button>
            ))}
          </div>
        </aside>
      </div>
      <div className="fleet-search">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            search(e.target.value);
            more(30);
          }}
          placeholder={en ? "Name or NORAD number" : "Název nebo číslo NORAD"}
          aria-label="NORAD"
        />
        <span>
          {indices.length} {en ? "results" : "výsledků"}
        </span>
      </div>
      <div className="fleet-list">
        {indices.slice(0, limit).map((i) => {
          const item = catalog.items[i];
          return (
            <button
              key={item.id}
              aria-pressed={target === item}
              onClick={(e) => {
                pick(item.id);
                e.currentTarget
                  .closest(".fleet")
                  ?.querySelector(".fleet-grid")
                  ?.scrollIntoView({ block: "start" });
              }}
            >
              <span>{item.name}</span>
              <small>
                {item.id} · {item.period.toFixed(0)} min
              </small>
            </button>
          );
        })}
      </div>
      {indices.length > limit && (
        <button onClick={() => more(limit + 30)}>
          {en ? "Show more" : "Zobrazit další"}
        </button>
      )}
      <small>
        {en
          ? "Public active Earth satellites. Categories estimated by name. Positions are calculated, not telemetry. Elements over seven days from the model time are omitted."
          : "Veřejný katalog aktivních družic Země. Kategorie jsou odhadem podle názvu. Polohy jsou vypočtené, nejde o telemetrii. Body s epochou vzdálenou přes sedm dní od času modelu se nezobrazují."}{" "}
        <a
          href="https://celestrak.org/NORAD/elements/"
          target="_blank"
          rel="noreferrer"
        >
          CelesTrak ↗
        </a>
      </small>
    </section>
  );
}
