import { useEffect, useState } from "react";
import {
  twoline2satrec,
  propagate,
  eciToGeodetic,
  gstime,
  invjday,
  degreesLat,
  degreesLong,
  type SatRec,
} from "satellite.js";

function locationAt(record: SatRec, time: number) {
  const date = new Date(time);
  const state = propagate(record, date);
  if (!state?.position) return null;
  const geo = eciToGeodetic(state.position, gstime(date));
  const lat = degreesLat(geo.latitude),
    lon = degreesLong(geo.longitude);
  if (![lat, lon, geo.height].every(Number.isFinite) || geo.height < 0)
    return null;
  return { lat, lon, height: geo.height, x: 180 + lon, y: 90 - lat };
}
export function OrbitTrack({ id, en }: { id: number; en: boolean }) {
  const [orbit, set] = useState<{
    record: SatRec;
    epoch: number;
    provider: string;
  }>();
  const [failed, fail] = useState(false);
  const [now, tick] = useState(Date.now);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fail(false);
    async function refresh() {
      try {
        const response = await fetch("/api/orbit?id=" + id, {
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const { one, two, provider } = await response.json();
        const record = twoline2satrec(one, two);
        const epoch = invjday(record.jdsatepoch).getTime();
        if (!Number.isFinite(epoch) || record.error) throw Error();
        if (!controller.signal.aborted) {
          set({ record, epoch, provider });
          fail(false);
        }
      } catch {
        if (!controller.signal.aborted) fail(true);
      }
    }
    void refresh();
    const update = setInterval(refresh, 7200000);
    const clock = setInterval(() => {
      if (!document.hidden) tick(Date.now());
    }, 5000);
    return () => {
      controller.abort();
      clearInterval(update);
      clearInterval(clock);
    };
  }, [id, attempt]);
  const valid = orbit && Math.abs(now - orbit.epoch) < 7 * 86400000;
  const points = valid
    ? Array.from({ length: 61 }, (_, i) =>
        locationAt(orbit.record, now + i * 60000),
      )
    : [];
  const current = points[0];
  const path = points
    .map((point, i) => {
      if (!point) return "";
      const previous = points[i - 1];
      return (
        (previous && Math.abs(previous.x - point.x) < 180 ? "L" : "M") +
        point.x +
        " " +
        point.y
      );
    })
    .join(" ");
  return (
    <section className="orbit-tracker">
      <h3>
        {en ? "Ground track · next hour" : "Průmět dráhy · příští hodina"}
      </h3>
      {current && orbit ? (
        <>
          <svg
            role="img"
            aria-label={
              en
                ? "Ground track in longitude and latitude"
                : "Dráha v zeměpisné délce a šířce"
            }
            viewBox="0 0 360 180"
          >
            {Array.from({ length: 11 }, (_, i) => (
              <path key={i} d={`M${30 + i * 30} 0v180`} stroke="#b3cbff28" />
            ))}
            {[-60, -30, 0, 30, 60].map((lat) => (
              <g key={lat}>
                <path
                  d={"M0 " + (90 - lat) + "h360"}
                  stroke={lat ? "#b3cbff28" : "#b3cbff70"}
                />
                <text x="5" y={87 - lat} fill="#b5cbee" fontSize="9">
                  {lat}°
                </text>
              </g>
            ))}
            {[-120, -60, 0, 60, 120].map((lon) => (
              <text
                key={lon}
                x={180 + lon}
                y="174"
                textAnchor="middle"
                fill="#b5cbee"
                fontSize="9"
              >
                {lon}°
              </text>
            ))}
            <path d={path} fill="none" stroke="#89f4ff" strokeWidth="1.7" />
            <circle cx={current.x} cy={current.y} r="9" fill="#9bffff44" />
            <circle cx={current.x} cy={current.y} r="4" fill="white" />
          </svg>
          <output>
            {current.lat.toFixed(2)}° {en ? "lat" : "šířka"} ·{" "}
            {current.lon.toFixed(2)}° {en ? "lon" : "délka"} ·{" "}
            {current.height.toFixed(1)} km
          </output>
          <small>
            SGP4 · {new Date(now).toISOString().slice(11, 19)} UTC ·{" "}
            {orbit.provider} · {en ? "Epoch" : "Epocha"}{" "}
            {new Date(orbit.epoch).toISOString().slice(0, 16).replace("T", " ")}{" "}
            UTC
          </small>
        </>
      ) : !failed && !orbit ? (
        <p role="status">…</p>
      ) : null}
      {(failed || (orbit && !current)) && (
        <div className="reference-tools">
          <p>
            {en
              ? "Orbit data unavailable or stale."
              : "Data dráhy nejsou dostupná nebo jsou zastaralá."}
          </p>
          <button onClick={() => retry(attempt + 1)}>
            {en ? "Retry" : "Zkusit znovu"}
          </button>
        </div>
      )}
    </section>
  );
}
