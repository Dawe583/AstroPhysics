import { useMemo, useState } from "react";
import { readSkyLink, skyLink } from "@/lib/skyLink";
import { Link, useSearchParams } from "react-router-dom";
import {
  Body,
  Ecliptic,
  HelioVector,
  PlanetOrbitalPeriod,
} from "astronomy-engine";
import { worlds } from "@/lib/worlds";

const day = 86_400_000;
const epoch = Date.UTC(2000, 0, 1, 12);
const planets = worlds.map((world) => ({
  ...world,
  body: (world.id[0].toUpperCase() + world.id.slice(1)) as Body,
}));
function sampleTracks() {
  return planets.map(({ body }) =>
    Array.from(
      { length: 129 },
      (_, index) =>
        Ecliptic(
          HelioVector(
            body,
            new Date(epoch + (index * PlanetOrbitalPeriod(body) * day) / 128),
          ),
        ).vec,
    ),
  );
}

export function SolarAtlas({ en }: { en: boolean }) {
  const tracks = useMemo(sampleTracks, []);
  const [params] = useSearchParams();
  const { planet, at } = readSkyLink(params);
  const [base, setBase] = useState(() => at?.getTime() ?? Date.now());
  const [offset, setOffset] = useState(0);
  const [inner, setInner] = useState(false);
  const [tilt, setTilt] = useState(38);
  const [selected, select] = useState<string>(planet ?? "earth");
  const date = useMemo(() => new Date(base + offset * day), [base, offset]);
  const positions = useMemo(
    () =>
      planets.map((planet) => ({
        planet,
        ...Ecliptic(HelioVector(planet.body, date)).vec,
      })),
    [date],
  );
  const active = positions.find(({ planet }) => planet.id === selected)!;
  const radians = (tilt * Math.PI) / 180;
  const scale = Math.min(280, 172 / Math.sin(radians)) / (inner ? 1.8 : 32);
  const project = ({ x, y, z }: { x: number; y: number; z: number }) => [
    320 + x * scale,
    195 - (y * Math.sin(radians) + z * Math.cos(radians)) * scale,
  ];
  const distance = Math.hypot(active.x, active.y, active.z);
  const locale = en ? "en-GB" : "cs-CZ";

  return (
    <section
      className="solar-atlas"
      aria-label={en ? "Solar System atlas" : "Atlas sluneční soustavy"}
    >
      <div className="solar-atlas-toolbar">
        <button
          aria-pressed={inner}
          onClick={() => {
            setInner(true);
            if (active.planet.n > 4) select("earth");
          }}
        >
          {en ? "Inner planets" : "Vnitřní planety"}
        </button>
        <button aria-pressed={!inner} onClick={() => setInner(false)}>
          {en ? "All planets" : "Celá soustava"}
        </button>
        <time dateTime={date.toISOString()}>
          {date.toLocaleString(locale, {
            timeZone: "UTC",
            dateStyle: "medium",
            timeStyle: "short",
          })}{" "}
          UTC
        </time>
      </div>
      <svg
        viewBox="0 0 640 390"
        role="img"
        aria-label={
          en
            ? "Tilted view of planetary positions around the Sun"
            : "Nakloněný pohled na polohy planet kolem Slunce"
        }
      >
        {tracks.slice(0, inner ? 4 : 8).map((track, index) => (
          <polyline
            key={planets[index].id}
            fill="none"
            stroke={planets[index].id === selected ? "#c5bdff" : "#8a9db566"}
            points={track.map((point) => project(point).join(",")).join(" ")}
          />
        ))}
        <circle
          cx="320"
          cy="195"
          r="13"
          fill="#ffcc72"
          className="solar-atlas-sun"
        />
        {positions.slice(0, inner ? 4 : 8).map((position) => {
          const { planet } = position;
          const [x, y] = project(position);
          return (
            <g key={planet.id} transform={`translate(${x} ${y})`}>
              <title>{en ? planet.en : planet.cs}</title>
              {planet.id === selected && (
                <circle r="15" fill="none" stroke="#ded7ff" />
              )}
              <image
                x="-11"
                y="-11"
                width="22"
                height="22"
                href={`/planets/icons/${planet.id}.webp`}
              />
            </g>
          );
        })}
      </svg>
      <div className="solar-atlas-toolbar">
        <label>
          {en ? "Day offset" : "Posun ve dnech"} <output>{offset}</output>
          <input
            type="range"
            min="-365"
            max="365"
            value={offset}
            onChange={(event) => setOffset(+event.target.value)}
          />
        </label>
        <label>
          {en ? "View angle" : "Úhel pohledu"} <output>{tilt}°</output>
          <input
            type="range"
            min="10"
            max="90"
            value={tilt}
            onChange={(event) => setTilt(+event.target.value)}
          />
        </label>
        <button
          onClick={() => {
            setBase(Date.now());
            setOffset(0);
          }}
        >
          {en ? "Today" : "Dnes"}
        </button>
      </div>
      <div className="solar-atlas-picker">
        {planets.map((planet) => (
          <button
            key={planet.id}
            aria-pressed={selected === planet.id}
            onClick={() => {
              select(planet.id);
              if (planet.n > 4) setInner(false);
            }}
          >
            {en ? planet.en : planet.cs}
          </button>
        ))}
      </div>
      <div className="solar-atlas-toolbar">
        <span>
          {en ? "Distance from Sun" : "Vzdálenost od Slunce"}{" "}
          <strong>
            {distance.toLocaleString(locale, { maximumFractionDigits: 3 })} AU
          </strong>
        </span>
        <Link to={skyLink("live", selected, date)}>
          {selected === "earth"
            ? en
              ? "Sky from Earth"
              : "Obloha ze Země"
            : en
              ? "Plan observation"
              : "Naplánovat pozorování"}{" "}
          ↗
        </Link>
        <Link to={`/?planet=${selected}`}>
          {en ? "Open planet" : "Otevřít planetu"} ↗
        </Link>
        <Link to={`/kepler?planet=${selected}`}>
          {en ? "Explore orbit" : "Prozkoumat dráhu"} ↗
        </Link>
      </div>
      <small>
        {en
          ? "Computed positions · Astronomy Engine. Orbit tracks sampled from J2000. Planet icons enlarged."
          : "Vypočtené polohy · Astronomy Engine. Dráhy vzorkované od epochy J2000. Ikony planet jsou zvětšené."}
      </small>
    </section>
  );
}
