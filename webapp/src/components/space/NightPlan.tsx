import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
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
  const [step, select] = useState(0);
  const [guess, answer] = useState("");
  const plan = useMemo(() => {
    const obs = new Observer(coords[0], coords[1], 0);
    function position(body: Body, date: Date) {
      const p = Equator(body, date, obs, true, true);
      return Horizon(date, obs, p.ra, p.dec, "normal");
    }
    return Array.from({ length: 49 }, (_, i) => {
      const date = new Date(now.getTime() + i * 1800000);
      const sun = position(Body.Sun, date).altitude;
      const planets = bodies.map((body, index) => {
        const world = worlds.find((w) => w.id === body.toLowerCase())!;
        return { ...position(body, date), world, colour: colours[index] };
      });
      return { date, sun, planets };
    });
  }, [coords, now]);
  const { date, sun, planets } = plan[step];
  const highest = planets.reduce((a, b) => (a.altitude > b.altitude ? a : b));
  const best = plan.reduce(
    (winner, row, i) => {
      if (row.sun > -12) return winner;
      const altitude = Math.max(...row.planets.map((p) => p.altitude));
      return altitude > winner.altitude ? { index: i, altitude } : winner;
    },
    { index: -1, altitude: 10 },
  );
  const name = (world: (typeof worlds)[number]) => (en ? world.en : world.cs);
  const time = (d: Date) =>
    d.toLocaleString(en ? "en-GB" : "cs-CZ", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  function jump(i: number) {
    select(i);
    answer("");
  }
  return (
    <section className="night-plan">
      <h2>{en ? "Next 24 hours" : "Příštích 24 hodin"}</h2>
      <output>
        {time(date)} · {en ? "device time" : "čas zařízení"}
      </output>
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
      <input
        type="range"
        min="0"
        max="48"
        value={step}
        onChange={(e) => jump(+e.target.value)}
        aria-label={en ? "Observation time" : "Čas pozorování"}
        aria-valuetext={time(date)}
      />
      <div className="night-jump">
        <button onClick={() => jump(0)}>{en ? "Now" : "Teď"}</button>
        {best.index >= 0 && (
          <button onClick={() => jump(best.index)}>
            {en ? "Suggested" : "Tip"} · {time(plan[best.index].date)}
          </button>
        )}
      </div>
      <small>
        {en ? "Sun" : "Slunce"} {sun.toFixed(1)}° ·{" "}
        {en
          ? "Altitude above the horizon does not guarantee visibility."
          : "Výška nad obzorem nezaručuje viditelnost."}
      </small>
      <small>
        {best.index >= 0
          ? en
            ? "Highest planet in half-hour samples with Sun below −12°."
            : "Nejvyšší poloha planety v půlhodinových krocích při Slunci pod −12°."
          : en
            ? "No planet above 10° with Sun below −12°."
            : "Žádná planeta nad 10° při Slunci pod −12°."}
      </small>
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
