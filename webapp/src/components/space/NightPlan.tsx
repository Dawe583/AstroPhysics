import { SkyLog } from "./SkyLog";
import { useMemo, useState } from "react";
import { readSkyLink, skyLink, saveObservation } from "@/lib/skyLink";
import { Link, useSearchParams } from "react-router-dom";
import { Body, Observer, Equator, Horizon } from "astronomy-engine";
import { worlds } from "@/lib/worlds";

const bodies = [
  Body.Mercury,
  Body.Venus,
  Body.Mars,
  Body.Jupiter,
  Body.Saturn,
  Body.Uranus,
  Body.Neptune,
];
const colours = [
  "#b9b5b4",
  "#ffe5ae",
  "#ff996e",
  "#ffcb9c",
  "#fae2b9",
  "#8ce9e7",
  "#84adff",
];
export function NightPlan({
  now,
  coords,
  en,
}: {
  now: Date;
  coords: number[];
  en: boolean;
}) {
  const [params] = useSearchParams();
  const [anchor, setAnchor] = useState(() => readSkyLink(params).at);
  const [target, setTarget] = useState(() => {
    const { planet } = readSkyLink(params);
    return planet === "earth" ? undefined : planet;
  });
  const start = anchor ?? now;
  const [step, select] = useState(0);
  const [guess, answer] = useState("");
  const plan = useMemo(() => {
    const obs = new Observer(coords[0], coords[1], 0);
    function position(body: Body, date: Date) {
      const p = Equator(body, date, obs, true, true);
      return Horizon(date, obs, p.ra, p.dec, "normal");
    }
    return Array.from({ length: 49 }, (_, i) => {
      const date = new Date(start.getTime() + i * 1800000);
      const sun = position(Body.Sun, date).altitude;
      const planets = bodies.map((body, index) => {
        const world = worlds.find((w) => w.id === body.toLowerCase())!;
        return { ...position(body, date), world, colour: colours[index] };
      });
      return { date, sun, planets };
    });
  }, [coords, start]);
  const { date, sun, planets } = plan[step];
  const highest = planets.reduce((a, b) => (a.altitude > b.altitude ? a : b));
  const pick = target ? planets.findIndex((p) => p.world.id === target) : -1;
  const best = plan.reduce(
    (winner, row, i) => {
      if (row.sun > -12) return winner;
      const altitude =
        pick >= 0
          ? row.planets[pick].altitude
          : Math.max(...row.planets.map((p) => p.altitude));
      return altitude > winner.altitude ? { index: i, altitude } : winner;
    },
    { index: -1, altitude: 10 },
  );
  const candidates = plan[Math.max(0, best.index)].planets;
  const auto = candidates.reduce((a, b) => (a.altitude > b.altitude ? a : b));
  const index = pick >= 0 ? pick : candidates.indexOf(auto);
  const focus = planets[index];
  const direction = (
    en
      ? ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
      : ["S", "SV", "V", "JV", "J", "JZ", "Z", "SZ"]
  )[Math.round(focus.azimuth / 45) % 8];
  const trace = plan.map((row, i) => [
    i * 6,
    50 - row.planets[index].altitude / 2,
  ]);
  const name = (world: (typeof worlds)[number]) => (en ? world.en : world.cs);
  const time = (d: Date) =>
    d.toLocaleString(en ? "en-GB" : "cs-CZ", {
      year: "numeric",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  function jump(i: number) {
    if (i && !anchor) setAnchor(now);
    select(i);
    answer("");
  }
  return (
    <section className="night-plan">
      <h2>{en ? "Observation window · 24 h" : "Plán pozorování · 24 h"}</h2>
      <output>
        {time(date)} · {en ? "device time" : "čas zařízení"}
      </output>
      <div className="sky-target" style={{ borderColor: focus.colour + "55" }}>
        <img
          alt=""
          width="58"
          height="58"
          src={`/planets/icons/${focus.world.id}.webp`}
        />
        <div>
          <select
            aria-label={en ? "Target planet" : "Cílová planeta"}
            value={target ?? ""}
            onChange={(event) => setTarget(event.target.value || undefined)}
          >
            <option value="">
              {en ? "Auto" : "Automaticky"}
              {!target && " · " + name(auto.world)}
            </option>
            {planets.map((p) => (
              <option key={p.world.id} value={p.world.id}>
                {name(p.world)}
              </option>
            ))}
          </select>
          <small>
            {en ? "Altitude" : "Výška"} {focus.altitude.toFixed(1)}° ·{" "}
            {direction} {focus.azimuth.toFixed()}°
          </small>
        </div>
      </div>
      <svg
        viewBox="-145 -145 290 290"
        role="img"
        aria-label={
          en
            ? "Above the horizon, looking up"
            : "Planety nad obzorem při pohledu vzhůru"
        }
      >
        {[120, 80, 40].map((r) => (
          <circle
            key={r}
            r={r}
            fill="none"
            stroke="#bfd8ff55"
            strokeDasharray={r === 120 ? undefined : "2 4"}
          />
        ))}
        <path d="M-120 0H120M0 -120V120" stroke="#ffffff35" />
        <g fill="#dee6ff" textAnchor="middle" fontSize="11">
          <text y="-127">{en ? "N" : "S"}</text>
          <text y="138">{en ? "S" : "J"}</text>
          <text x="-133" y="4">
            {en ? "E" : "V"}
          </text>
          <text x="133" y="4">
            {en ? "W" : "Z"}
          </text>
        </g>
        {planets.map(({ world, altitude, azimuth, colour }) => {
          if (altitude < 0) return null;
          const theta = (azimuth * Math.PI) / 180,
            r = 120 * (1 - altitude / 90);
          return (
            <g
              key={world.id}
              transform={`translate(${-r * Math.sin(theta)} ${-r * Math.cos(theta)})`}
            >
              <title>
                {name(world)} · {altitude.toFixed(1)}°
              </title>
              {focus.world.id === world.id && (
                <circle
                  r="15"
                  stroke={colour}
                  strokeDasharray="4 3"
                  fill="none"
                />
              )}
              <circle r="11" fill={colour} opacity=".18" />
              <circle r="8" fill={colour} />
              <text
                y="3.5"
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill="#060915"
              >
                {world.n}
              </text>
            </g>
          );
        })}
      </svg>
      <small>
        {name(focus.world)} ·{" "}
        {focus.altitude < 0
          ? en
            ? "Below horizon"
            : "Pod obzorem"
          : sun >= 0
            ? en
              ? "Daylight"
              : "Denní světlo"
            : sun > -18
              ? en
                ? "Twilight"
                : "Soumrak"
              : en
                ? "Night"
                : "Noc"}
      </small>
      <svg
        className="sky-track"
        viewBox="0 0 288 100"
        role="img"
        aria-label={
          en
            ? "Altitude over 24 hours. Gold marks daylight."
            : "Výška během 24 hodin. Zlatá označuje den."
        }
      >
        {plan.slice(0, -1).map((row, i) => (
          <rect
            key={i}
            x={i * 6}
            width="6"
            height="100"
            fill={
              row.sun >= 0
                ? "#fdb95735"
                : row.sun > -12
                  ? "#bc91ff35"
                  : "#4864c01f"
            }
          />
        ))}
        <path d="M0 50H288" stroke="#d6e0ff88" strokeDasharray="3 3" />
        <polygon
          points={`0,100 ${trace.join(" ")} 288,100`}
          fill={focus.colour}
          opacity=".1"
        />
        <polyline
          points={trace.join(" ")}
          stroke={focus.colour}
          fill="none"
          strokeWidth="2"
        />
        <path d={`M${step * 6} 0v100`} stroke="white" opacity=".8" />
        <circle
          cx={trace[step][0]}
          cy={trace[step][1]}
          r="4"
          fill="white"
          stroke="#121b30"
        />
      </svg>
      <div className="sky-times">
        {[0, 12, 24, 36, 48].map((i) => (
          <span key={i}>
            {plan[i].date.toLocaleTimeString(en ? "en-GB" : "cs-CZ", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        ))}
      </div>
      <input
        type="range"
        min="0"
        max="48"
        value={step}
        onChange={(e) => jump(+e.target.value)}
        aria-label={en ? "Observation time" : "Čas pozorování"}
        aria-valuetext={time(date)}
      />
      <label className="night-date">
        {en ? "Observation night · local time from 18:00" : "Noc pozorování · od 18:00 místního času"}
        <input type="date" min="1900-01-01" max="2100-12-31"
          value={new Date(start.getTime() - start.getTimezoneOffset()*60000).toISOString().slice(0,10)}
          onChange={event => {
            const input = event.currentTarget;
            if (!input.value || !input.validity.valid) return;
            setAnchor(new Date(input.value + "T18:00:00"));
            jump(0);
          }} />
      </label>
      <div className="night-jump">
        <button
          onClick={() => {
            setAnchor(null);
            jump(0);
          }}
        >
          {en ? "Now" : "Teď"}
        </button>
        {best.index >= 0 && (
          <button onClick={() => jump(best.index)}>
            {en ? "Suggested" : "Tip"} · {time(plan[best.index].date)}
          </button>
        )}
      </div>
      <div className="night-jump">
        <Link to={skyLink("scale", focus.world.id, date)}>
          {en ? "Orbit atlas" : "Atlas drah"} ↗
        </Link>
        <button
          onClick={() =>
            saveObservation(focus.world.id, name(focus.world), date, en)
          }
        >
          {en ? "Calendar" : "Kalendář"} · 30 min ↓
        </button>
      </div>
      <small>
        {en
          ? "Gold marks daylight, violet marks twilight down to −12°. Dashed line = horizon."
          : "Zlatá značí den, fialová soumrak do −12°. Čárkovaná čára je obzor."}
      </small>
      <small>
        {en ? "Sun" : "Slunce"} {sun.toFixed(1)}° ·{" "}
        {en
          ? "Altitude above the horizon does not guarantee visibility."
          : "Výška nad obzorem nezaručuje viditelnost."}
      </small>
      <small>
        {best.index >= 0
          ? en
            ? "Suggested time uses the greatest altitude above 10° in 30-minute steps with the Sun at or below −12°."
            : "Tip vybírá největší výšku nad 10° v půlhodinových krocích při poloze Slunce −12° nebo níž."
          : en
            ? "No suitable sample above 10° with Sun below −12°."
            : "V tomto období není planeta nad 10° při poloze Slunce −12° nebo níž."}
      </small>
      <SkyLog planet={focus.world.id} date={date} en={en}/>
      <details>
        <summary>
          {en ? "Which planet is highest?" : "Která planeta je nejvýš?"}
        </summary>
        <div className="night-jump">
          {planets.map(({ world }) => (
            <button
              key={world.id}
              aria-pressed={guess === world.id}
              onClick={() => answer(world.id)}
            >
              {world.n} · {name(world)}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {guess && (
            <>
              {guess === highest.world.id
                ? en
                  ? "Correct! "
                  : "Správně! "
                : en
                  ? "Highest is "
                  : "Nejvýš je "}
              {name(highest.world)} · {highest.altitude.toFixed(1)}°
            </>
          )}
        </p>
      </details>
      {planets.map(({ world, altitude, azimuth, colour }) => (
        <Link className="night-item" key={world.id} to={"/?planet=" + world.id}>
          <span style={{ color: colour }}>{world.n}</span> {name(world)}
          <span>
            {altitude.toFixed(1)}° · {azimuth.toFixed()}° ↗
          </span>
        </Link>
      ))}
      <small>
        {en
          ? "Altitude · azimuth · Astronomy Engine"
          : "Výška · azimut · Astronomy Engine"}
      </small>
    </section>
  );
}
