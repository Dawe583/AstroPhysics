import { memo, useMemo, useState } from "react";
import {
  MapPin,
  Moon,
  Sun,
  ArrowUpFromLine,
  ArrowDownToLine,
} from "lucide-react";
import {
  horizontal,
  locations,
  nightTrack,
  type Coords,
} from "@/lib/astro/moonHorizon";
import { day, type LunarSky } from "@/lib/astro/lunar";
import { PhaseDisc } from "./PhaseDisc";
import { formatUTC } from "./lunarData";

const clock = (ms: number) => new Date(ms).toISOString().slice(11, 16);
const y = (angle: number) => 100 - angle;
function shade(solar: number) {
  if (solar >= 0) return "#33344b";
  if (solar >= -6) return "#493146";
  if (solar >= -12) return "#252746";
  if (solar >= -18) return "#141f38";
  return "#070d1d";
}
const Paths = memo(function Paths({
  samples,
}: {
  samples: ReturnType<typeof nightTrack>["samples"];
}) {
  const line = (field: "altitude" | "solar") =>
    samples.map((s, i) => i * 20 + "," + y(s[field]).toFixed(2)).join(" ");
  return (
    <svg viewBox="0 0 960 200" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id="above-horizon">
          <rect width="960" height="100" />
        </clipPath>
      </defs>
      <g shapeRendering="crispEdges">
        {samples.slice(1).map((p, i) => (
          <rect
            key={i}
            x={i * 20}
            width="20"
            height="200"
            fill={shade((p.solar + samples[i].solar) / 2)}
          />
        ))}
      </g>
      <rect y="100" width="960" height="100" fill="#060911" fillOpacity=".61" />
      <path
        d="M0 40h960 M0 160h960 M240 0v200 M480 0v200 M720 0v200"
        fill="none"
        stroke="#bfd1ff"
        strokeOpacity=".2"
        strokeDasharray="4 5"
      />
      <polygon
        points={"0,200 " + line("altitude") + " 960,200"}
        clipPath="url(#above-horizon)"
        fill="#90abff"
        fillOpacity=".18"
      />
      <path d="M0 100h960" stroke="#cfdafa" strokeOpacity=".58" />
      <polyline
        points={line("solar")}
        stroke="#ffc180"
        strokeWidth="1.7"
        fill="none"
        strokeDasharray="5 6"
        vectorEffect="non-scaling-stroke"
      />
      <polyline
        points={line("altitude")}
        stroke="#c3ccff"
        strokeWidth="2"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
});

export default function MoonPlanner({
  en,
  ms,
  sky,
  jump,
}: {
  en: boolean;
  ms: number;
  sky: LunarSky;
  jump: (t: number) => void;
}) {
  const [site, pick] = useState(0);
  const [custom, save] = useState<Coords>([50.08, 14.44]);
  const coords = useMemo<Coords>(
    () => (site < 0 ? custom : [locations[site][2], locations[site][3]]),
    [site, custom],
  );
  const midnight = Math.floor(ms / day) * day;
  const { rise, set, samples } = useMemo(
    () => nightTrack(midnight, coords),
    [midnight, coords],
  );
  const { altitude, azimuth, solar } = useMemo(
    () => horizontal(ms, coords),
    [ms, coords],
  );
  const degrees = (val: number) =>
    val.toLocaleString(en ? "en-GB" : "cs-CZ", {
      maximumFractionDigits: 1,
      minimumFractionDigits: 1,
    }) + "°";
  const minutes = Math.floor((ms - midnight) / 60000);
  const status =
    altitude < 0
      ? en
        ? "Below the horizon"
        : "Pod obzorem"
      : solar >= 0
        ? en
          ? "In daylight"
          : "Za denního světla"
        : solar >= -18
          ? en
            ? "Twilight"
            : "Za soumraku"
          : en
            ? "Dark sky"
            : "Za tmy";
  return (
    <section className="moon-planner" aria-labelledby="planner-title">
      <header>
        <h2 id="planner-title">
          {en ? "Moon above the horizon" : "Měsíc nad obzorem"}
        </h2>
        <label>
          <MapPin size={18} />
          <select
            aria-label={en ? "Observing site" : "Pozorovací místo"}
            value={site}
            onChange={(e) => pick(+e.target.value)}
          >
            {locations.map((l, i) => (
              <option key={i} value={i}>
                {l[en ? 1 : 0]}
              </option>
            ))}
            <option value="-1">{en ? "Coordinates" : "Souřadnice"}</option>
          </select>
        </label>
      </header>
      {site < 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            save([Number(data.get("lat")), Number(data.get("lon"))]);
          }}
        >
          <label>
            {en ? "Latitude" : "Šířka"}
            <input
              name="lat"
              defaultValue={custom[0]}
              min="-90"
              max="90"
              type="number"
              step="any"
              required
            />
          </label>
          <label>
            {en ? "Longitude" : "Délka"}
            <input
              name="lon"
              defaultValue={custom[1]}
              min="-180"
              max="180"
              type="number"
              step="any"
              required
            />
          </label>
          <button>{en ? "Apply" : "Použít"}</button>
        </form>
      )}
      <div className="planner-caption">
        <strong>{formatUTC(ms, en)} UTC</strong>
        <span>{status}</span>
      </div>
      <div className="planner-chart">
        <Paths samples={samples} />
        {[60, 0, -60].map((angle) => (
          <span key={angle} style={{ top: y(angle) / 2 + "%" }}>
            {angle}°
          </span>
        ))}
        <div
          className="planner-hand"
          style={{ left: ((ms - midnight) / day) * 100 + "%" }}
        >
          <div style={{ top: y(altitude) / 2 + "%" }}>
            <PhaseDisc fraction={sky.fraction} waning={sky.phase > 180} />
          </div>
        </div>
        <input
          aria-label={en ? "Observer time" : "Čas pozorování"}
          type="range"
          min={0}
          max={1439}
          value={minutes}
          aria-valuetext={clock(ms) + " UTC · " + degrees(altitude)}
          onChange={(e) => jump(midnight + e.target.valueAsNumber * 60000)}
        />
        <div className="planner-time">
          {["00", "06", "12", "18", "24"].map((hour) => (
            <span key={hour}>{hour}</span>
          ))}
        </div>
      </div>
      <div className="planner-values">
        <span>
          <Moon />
          {en ? "Moon" : "Měsíc"} <b>{degrees(altitude)}</b>
        </span>
        <span>
          <Sun />
          {en ? "Sun" : "Slunce"} <b>{degrees(solar)}</b>
        </span>
        <span>
          {en ? "Moon azimuth" : "Azimut Měsíce"} <b>{degrees(azimuth)}</b>
        </span>
        <button
          disabled={rise === null}
          onClick={() => rise !== null && jump(rise)}
        >
          <ArrowUpFromLine />
          {en ? "Rise" : "Východ"} <b>{rise === null ? "—" : clock(rise)}</b>
        </button>
        <button
          disabled={set === null}
          onClick={() => set !== null && jump(set)}
        >
          <ArrowDownToLine />
          {en ? "Set" : "Západ"} <b>{set === null ? "—" : clock(set)}</b>
        </button>
      </div>
      <p>
        {en
          ? "Drag to change time in both views. The dashed line tracks the Sun. Rise and set assume a level horizon and standard refraction."
          : "Posunutím změníš čas i ve 3D. Přerušovaná čára ukazuje výšku Slunce. Východ a západ předpokládají rovný obzor a standardní lom světla."}
      </p>
    </section>
  );
}
