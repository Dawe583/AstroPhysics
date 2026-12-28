import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Download,
  Minus,
  Plus,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import { worlds, elements, jpl } from "@/lib/worlds";
import { position, track } from "@/lib/astro/keplerScene";
import OrbitDiagram from "@/components/space/OrbitDiagram";
import "@/styles/kepler.css";

const Kepler3D = lazy(() => import("@/components/space/Kepler3D"));
const custom = [1.5, 0.48];
const modes = [
  ["Scéna 3D", "3D scene", Orbit],
  ["Analýza", "Analysis", Activity],
  ["Výuka", "Learn", BookOpen],
] as const;
const periodMs = 24000;
type Track = ReturnType<typeof track>;
function exportData(a: number, e: number, orbit: Track) {
  const rows = orbit.speeds.map((speed, i) =>
    [a, e, (i / 360) * orbit.days, position(a, e, i / 360).radius, speed].join(
      ",",
    ),
  );
  const file = new Blob([["a_AU,e,t_days,r_AU,v_km_s", ...rows].join("\r\n")], {
    type: "text/csv",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "kepler.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function SpeedPlot({
  orbit,
  phase,
  speed,
  en,
  seek,
}: {
  orbit: Track;
  phase: number;
  speed: number;
  en: boolean;
  seek: (n: number) => void;
}) {
  const { max, min, speeds } = orbit;
  const line = useMemo(
    () =>
      speeds
        .map((v, i) => (i * 1000) / 360 + "," + ((max - v) * 100) / (max - min))
        .join(" "),
    [max, min, speeds],
  );
  const title = en ? "Speed over one orbit" : "Rychlost během oběhu";
  return (
    <div className="speed-plot">
      <div className="speed-y">
        {[max, (max + min) / 2, min].map((v) => (
          <span key={v}>
            {v.toLocaleString(en ? "en-US" : "cs-CZ", {
              maximumFractionDigits: 2,
            })}
          </span>
        ))}
      </div>
      <div className="speed-data">
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wash" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="#69ddff" stopOpacity=".33" />
              <stop offset="1" stopColor="#69ddff" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <polygon points={"0,100 " + line + " 1000,100"} fill="url(#wash)" />
          <polyline
            points={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <i style={{ left: phase * 100 + "%" }}>
          <b style={{ top: ((max - speed) * 100) / (max - min) + "%" }} />
        </i>
        <input
          type="range"
          min={0}
          max={10000}
          value={Math.round(phase * 10000)}
          aria-label={title}
          aria-valuetext={(phase * 100).toFixed(2) + " %"}
          onChange={(ev) => seek(+ev.target.value / 10000)}
        />
      </div>
      <div className="speed-x">
        {[0, 25, 50, 75, 100].map((n) => (
          <span key={n}>{n}%</span>
        ))}
      </div>
    </div>
  );
}
function Simulator({
  id,
  en,
  choose,
  mode,
  show,
}: {
  mode: number;
  show: (n: number) => void;
  id: string;
  en: boolean;
  choose: (id: string) => void;
}) {
  const initial = elements[id] ?? custom;
  const [a, axis] = useState(initial[0]),
    [e, ecc] = useState(initial[1]);
  const [phase, setPhase] = useState(0.34);
  const [yaw, spin] = useState(26),
    [zoom, scale] = useState(1);
  const [tilt, setTilt] = useState(42);
  const [playing, play] = useState(false);

  const [answer, respond] = useState<number>();
  const world = worlds.find((w) => w.id === id);
  const modified = a !== initial[0] || e !== initial[1];
  const orbit = useMemo(() => track(a, e), [a, e]);
  const { speed, radius } = position(a, e, phase);
  const f = (n: number, d = 2) =>
    n.toLocaleString(en ? "en-US" : "cs-CZ", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  useEffect(() => {
    if (!playing) return;
    let raf = 0,
      previous = performance.now();
    function frame(now: number) {
      const elapsed = Math.max(0, Math.min(100, now - previous));
      previous = now;
      if (!document.hidden) setPhase((t) => (t + elapsed / periodMs) % 1);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  function seek(t: number) {
    play(false);
    setPhase(t);
  }
  function reset() {
    spin(26);
    scale(1);
    seek(0.34);
    setTilt(42);
    axis(initial[0]);
    ecc(initial[1]);
    respond(undefined);
  }
  function slider(
    name: string,
    display: string,
    value: number,
    min: number,
    max: number,
    step: number,
    set: (v: number) => void,
  ) {
    return (
      <label>
        <span>
          {name}
          <strong>{display}</strong>
        </span>
        <input
          type="range"
          aria-label={name}
          aria-valuetext={display}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(ev) => set(+ev.target.value)}
        />
      </label>
    );
  }
  const title = en ? "Kepler orbits" : "Keplerovy dráhy";
  const chartTitle = en ? "Speed over one orbit" : "Rychlost během oběhu";
  const radiusLabel = en ? "Distance" : "Vzdálenost";
  const speedLabel = en ? "Speed" : "Rychlost";
  const selectName = en ? "Orbit preset" : "Předloha dráhy";
  const name =
    world?.[en ? "en" : "cs"] ?? (en ? "Custom orbit" : "Vlastní dráha");
  return (
    <article className="kepler">
      <header>
        <h1>{title}</h1>
        <div className="kepler-modes">
          {modes.map(([cs, eng, Icon], i) => (
            <button key={eng} aria-pressed={i === mode} onClick={() => show(i)}>
              {mode === i && (
                <motion.i
                  layoutId="orbit-mode"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                />
              )}
              <Icon size={17} />
              {en ? eng : cs}
            </button>
          ))}
        </div>
      </header>
      <section className="kepler-board">
        <div className="kepler-screen">
          <div className="kepler-field">
            <OrbitDiagram
              a={a}
              e={e}
              tilt={tilt}
              phase={phase}
              planet={world?.id ?? "earth"}
              areas={mode === 2}
              label={name + " · " + f(phase * 100, 1) + " %"}
            />
            {mode === 0 && (
              <Suspense fallback={null}>
                <Kepler3D
                  e={e}
                  tilt={tilt}
                  phase={phase}
                  yaw={yaw}
                  zoom={zoom}
                  planet={id || "earth"}
                  en={en}
                  move={(az, alt) => {
                    spin(az);
                    setTilt(Math.round(Math.min(82, Math.max(0, alt))));
                  }}
                />
              </Suspense>
            )}
            <span className="phase-label">1 M☉　·　{f(phase * 100, 1)} %</span>
            <span className="orbit-name">
              {name}
              {modified && world ? (en ? " · edited" : " · upraveno") : ""}
            </span>
            {mode === 0 && (
              <div className="orbit-zoom">
                <button
                  aria-label={en ? "Zoom out" : "Oddálit"}
                  disabled={zoom <= 0.6}
                  onClick={() => scale(Math.max(0.6, zoom - 0.2))}
                >
                  <Minus size={16} />
                </button>
                <button
                  aria-label={en ? "Zoom in" : "Přiblížit"}
                  disabled={zoom >= 2.8}
                  onClick={() => scale(Math.min(2.8, zoom + 0.2))}
                >
                  <Plus size={16} />
                </button>
              </div>
            )}
            <span className="orbit-note orbit-regular">
              {mode === 0
                ? en
                  ? "3D · Drag to orbit"
                  : "3D · Táhni pro otočení"
                : en
                  ? "60 equal time steps"
                  : "60 stejných časových úseků"}
            </span>
          </div>
          <dl>
            {[
              [radiusLabel, f(radius) + " AU"],
              [speedLabel, f(speed) + " km/s"],
              [en ? "Period" : "Oběžná doba", f(orbit.days, 1) + " d"],
            ].map(([key, v]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="kepler-controls">
          <div className="kepler-preset">
            <SlidersHorizontal size={18} />
            <select
              aria-label={selectName}
              value={id}
              onChange={(ev) => choose(ev.target.value)}
            >
              <option value="">{en ? "Custom orbit" : "Vlastní dráha"}</option>
              {worlds.map((w) => (
                <option key={w.id} value={w.id}>
                  {w[en ? "en" : "cs"]}
                </option>
              ))}
            </select>
          </div>
          {slider(
            en ? "Semi-major axis" : "Velká poloosa",
            f(a, 3) + " AU",
            Math.log2(a),
            -2,
            5,
            0.001,
            (n) => axis(2 ** n),
          )}
          {slider(
            en ? "Eccentricity" : "Excentricita",
            f(e, 4),
            e,
            0,
            0.88,
            0.0001,
            (n) => {
              ecc(n);
              respond(undefined);
            },
          )}
          {slider(
            en ? "View tilt" : "Sklon pohledu",
            tilt + "°",
            tilt,
            0,
            82,
            1,
            setTilt,
          )}
          {slider(
            en ? "Time since perihelion" : "Čas od přísluní",
            f(phase * orbit.days, 1) + " d",
            phase,
            0,
            1,
            0.0001,
            seek,
          )}
          <div className="kepler-buttons">
            <button onClick={() => play(!playing)}>
              {playing ? (
                <Pause size={17} />
              ) : (
                <Play size={17} fill="currentColor" />
              )}
              {playing
                ? en
                  ? "Pause"
                  : "Pozastavit"
                : en
                  ? "Play"
                  : "Spustit"}
            </button>
            <button onClick={reset}>
              <RotateCcw size={16} />
              {en ? "Reset" : "Obnovit"}
            </button>
          </div>
        </div>
      </section>
      {mode === 1 && (
        <section className="kepler-analysis">
          <header>
            <h2>
              {chartTitle} <small>km/s</small>
            </h2>
            <button onClick={() => exportData(a, e, orbit)}>
              <Download size={15} />
              CSV
            </button>
          </header>
          <SpeedPlot
            orbit={orbit}
            phase={phase}
            en={en}
            speed={speed}
            seek={seek}
          />
          <p>
            {en
              ? "Drag along the graph to move the planet. Horizontal axis shows elapsed time as a fraction of the period."
              : "Tažením v grafu posuneš planetu. Vodorovná osa ukazuje, jaká část oběžné doby uplynula."}
          </p>
        </section>
      )}
      {mode === 2 && (
        <section className="kepler-analysis">
          <h2>{en ? "Equal time, equal area" : "Stejný čas, stejná plocha"}</h2>
          <p>
            {en
              ? "Each sector spans 11% of the period. A line from the Sun to the planet sweeps out the same area in both intervals. Where is the planet fastest?"
              : "Každá výseč odpovídá 11 % oběžné doby. Spojnice Slunce a planety v obou případech opíše stejnou plochu. Kde se planeta pohybuje nejrychleji?"}
          </p>
          <div className="kepler-quiz">
            {(en
              ? ["Perihelion", "Aphelion", "Same speed everywhere"]
              : ["V přísluní", "V odsluní", "Všude stejně"]
            ).map((text, index) => (
              <button
                key={index}
                aria-pressed={answer === index}
                onClick={() => {
                  respond(index);
                  seek(index === 1 ? 0.5 : 0);
                }}
              >
                {text}
              </button>
            ))}
          </div>
          {answer !== undefined && (
            <p role="status">
              {answer === (e === 0 ? 2 : 0)
                ? en
                  ? "Correct. "
                  : "Správně. "
                : en
                  ? "Try again. "
                  : "Zkus to znovu. "}
              {e === 0
                ? en
                  ? "A circle has a constant radius."
                  : "Na kružnici je vzdálenost od Slunce stálá."
                : en
                  ? "Near the Sun, the shorter radius must sweep a longer arc."
                  : "Blíž ke Slunci musí kratší průvodič za stejný čas opsat delší oblouk."}{" "}
              {f(orbit.high)} km/s · {f(orbit.low)} km/s
            </p>
          )}
        </section>
      )}
      <footer>
        <p>
          {en
            ? "Two-body model. One revolution takes 24 s in playback. Sizes of bodies and velocity arrow are illustrative. Orbit scaled to fit."
            : "Model dvou těles. Jeden oběh v animaci trvá 24 s. Velikosti těles i délka šipky rychlosti jsou ilustrační. Dráha se přizpůsobuje oknu."}{" "}
          {en
            ? "Presets use J2000 orbital elements. Earth refers to the Earth–Moon barycentre. This is a simulation, not a live position."
            : "Předlohy vycházejí z prvků dráhy pro epochu J2000. Země zastupuje těžiště soustavy Země–Měsíc. Poloha je simulovaná."}
        </p>
        <div>
          <a href={jpl} target="_blank" rel="noreferrer">
            NASA JPL <ArrowUpRight size={14} />
          </a>
          <Link to={"/?planet=" + (id || "earth")}>
            {en ? "Planet atlas" : "Atlas planet"} <ArrowUpRight size={14} />
          </Link>
          <Link to="/viz">
            {en ? "Earth orbits" : "Dráhy kolem Země"}{" "}
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </footer>
    </article>
  );
}
export default function KeplerPage() {
  const [query, update] = useSearchParams();
  const en = useI18n((s) => s.language === "en");
  const id = worlds.find((w) => w.id === query.get("planet"))?.id ?? "";
  const [mode, show] = useState(1);
  return (
    <Simulator
      mode={mode}
      show={show}
      key={id}
      id={id}
      en={en}
      choose={(planet) =>
        update(planet ? { planet } : {}, {
          replace: true,
          preventScrollReset: true,
        })
      }
    />
  );
}
