import { PhaseDisc } from "./PhaseDisc";
import {
  useEffect,
  useRef,
  useState,
  useImperativeHandle,
  type Ref,
} from "react";
import { useReducedMotion, motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Earth,
  Expand,
  Link2,
  Minimize,
  Minus,
  Moon,
  Orbit,
  Plus,
  RotateCcw,
  Scan,
  Telescope,
} from "lucide-react";
import { phaseIndex, phaseNames, type LunarSky } from "@/lib/astro/lunar";
import { BasicDiscs, LunarOrbit, Sites } from "./LunarOptics";
import {
  aim,
  defaultLens,
  frame,
  type Lens,
  type Target,
  type CameraState,
} from "./lunarView";
import LunarSurface, { type RenderState } from "./LunarSurface";
import { contacts, places } from "./lunarData";

const targets = [
  ["moon", "Měsíc", "Moon", Moon],
  ["earth", "Země", "Earth", Earth],
  ["orbit", "Oběh", "Orbit", Orbit],
] as const;
const bound = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));
function pointGap(points: Map<number, number[]>) {
  const [[x, y], [a, b]] = Array.from(points.values());
  return Math.hypot(x - a, y - b);
}
export default function LunarStage({
  ms,
  initial,
  camera,
  en,
  sky,
  target,
  switchTarget,
  immersive,
  expand,
  share,
  shared,
  contact,
}: {
  ms: number;
  initial: CameraState;
  camera: Ref<CameraState>;
  en: boolean;
  sky: LunarSky;
  target: Target;
  switchTarget: (target: Target) => void;
  immersive: boolean;
  expand: () => void;
  share: () => void;
  shared: boolean;
  contact: number;
}) {
  const reduce = useReducedMotion();
  const [lens, setLens] = useState<Lens>(initial.lens);
  const [showPlaces, mark] = useState(initial.showPlaces);
  const [selected, select] = useState(initial.selected);
  const [actual, exact] = useState(initial.actual);
  useImperativeHandle(camera, () => ({ lens, showPlaces, selected, actual }), [
    lens,
    showPlaces,
    selected,
    actual,
  ]);
  const flight = useRef(0);
  const [size, resize] = useState([880, 500]);
  const [state, onState] = useState<RenderState>("loading");
  const field = useRef<HTMLDivElement>(null);
  const points = useRef(new Map<number, number[]>());
  const orbit = target === "orbit",
    moon = target === "moon";
  const sites = orbit ? [] : places[target];
  const focus = sites[selected];
  const [w, h] = size;
  const currentLens = focus ? aim(sky, moon, focus[2], focus[3]) : lens;
  const f = frame(sky, target, currentLens, w, h, actual, immersive);
  function fly(index: number) {
    cancelAnimationFrame(flight.current);
    const start = currentLens;
    const site = sites[index];
    const end = site ? aim(sky, moon, site[2], site[3]) : defaultLens;
    const angle = end.yaw - start.yaw;
    const yaw = Math.atan2(Math.sin(angle), Math.cos(angle));
    select(-1);
    const finish = () => {
      setLens(end);
      select(index);
    };
    if (reduce) {
      finish();
      return;
    }
    const began = performance.now();
    function step(now: number) {
      const elapsed = Math.max(0, now - began);
      if (elapsed >= 290) {
        finish();
        return;
      }
      const t = 1 - (1 - elapsed / 290) ** 3;
      setLens({
        pitch: start.pitch + t * (end.pitch - start.pitch),
        yaw: start.yaw + yaw * t,
        zoom: start.zoom + t * (end.zoom - start.zoom),
      });
      flight.current = requestAnimationFrame(step);
    }
    flight.current = requestAnimationFrame(step);
  }
  useEffect(() => () => cancelAnimationFrame(flight.current), []);
  function release() {
    cancelAnimationFrame(flight.current);
    if (focus) {
      setLens(currentLens);
      select(-1);
    }
  }
  const label = phaseNames[phaseIndex(sky.phase)][+en];
  const locale = en ? "en-US" : "cs-CZ";
  const num = (n: number, digits = 0) =>
    n.toLocaleString(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  const zoom = (v: number) => {
    release();
    setLens((l) => ({ ...l, zoom: bound(l.zoom * v, 0.6, 4) }));
  };
  const spin = (dx: number, dy: number) => {
    release();
    setLens((l) => ({
      ...l,
      yaw: l.yaw - dx,
      pitch: bound(l.pitch + dy, -2.1, 2.1),
    }));
  };
  function reset() {
    cancelAnimationFrame(flight.current);
    setLens(defaultLens);
    select(-1);
  }
  function change(mode: Target) {
    reset();
    mark(false);
    switchTarget(mode);
  }
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) resize([width, height]);
    });
    ro.observe(field.current!);
    return () => ro.disconnect();
  }, []);
  const ready = state === "ready";
  const head = moon
    ? en
      ? "Moon"
      : "Měsíc"
    : orbit
      ? en
        ? "Orbit"
        : "Oběh"
      : en
        ? "Earth"
        : "Země";
  const info = moon
    ? en
      ? "View from Earth"
      : "Pohled ze Země"
    : orbit
      ? en
        ? "Earth & Moon"
        : "Země a Měsíc"
      : en
        ? "View from the Moon"
        : "Pohled z Měsíce";
  const free = lens.pitch !== 0 || lens.yaw !== 0;
  const distance = num(sky.distance) + " km";
  const hero = moon
    ? num((contact >= 0 ? sky.umbra : sky.fraction) * 100, 1) + " %"
    : orbit
      ? distance
      : num((1 - sky.toSun.dot(sky.near)) * 50, 1) + " %";
  return (
    <section
      className="lunar-stage"
      data-target={target}
      data-render={state}
      data-immersive={immersive}
      data-closeup={lens.zoom > 1.3}
    >
      <div
        ref={field}
        className="lunar-field"
        role="group"
        tabIndex={ready || orbit ? 0 : -1}
        aria-label={
          en
            ? "3D camera. Drag or use arrow keys to rotate. Plus and minus zoom."
            : "3D kamera. Tažením nebo šipkami otáčíš, plus a minus mění přiblížení."
        }
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          switch (e.key) {
            case "ArrowLeft":
              spin(-0.13, 0);
              break;
            case "ArrowRight":
              spin(0.13, 0);
              break;
            case "ArrowUp":
              spin(0, -0.13);
              break;
            case "ArrowDown":
              spin(0, 0.13);
              break;
            case "+":
            case "=":
              zoom(1.25);
              break;
            case "-":
              zoom(0.8);
              break;
            case "Home":
              reset();
              break;
            default:
              return;
          }
          e.preventDefault();
        }}
        onDoubleClick={() => (lens.zoom > 1.25 ? reset() : zoom(1.7))}
        onPointerDown={(e) => {
          if (e.button !== 0 || (!ready && !orbit)) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          points.current.set(e.pointerId, [e.clientX, e.clientY]);
        }}
        onLostPointerCapture={(e) => {
          points.current.delete(e.pointerId);
        }}
        onPointerMove={(e) => {
          const active = points.current,
            old = active.get(e.pointerId);
          if (!old) return;
          const before = active.size === 2 ? pointGap(active) : 0;
          active.set(e.pointerId, [e.clientX, e.clientY]);
          if (before > 0) zoom(pointGap(active) / before);
          else if (active.size === 1) {
            const k = Math.min(w, h) * 0.386 * lens.zoom;
            spin((e.clientX - old[0]) / k, (e.clientY - old[1]) / k);
          }
        }}
      >
        {orbit && <LunarOrbit ms={ms} view={f} en={en} />}
        {!ready && <BasicDiscs view={f} target={target} sky={sky} />}
        <LunarSurface frame={f} onState={onState} />
      </div>
      {showPlaces && !orbit && ready && (
        <Sites
          view={f}
          target={target}
          en={en}
          selected={selected}
          select={(i) => fly(i === selected ? -1 : i)}
        />
      )}
      <div className="lunar-tools">
        <div className="lunar-tabs">
          {targets.map(([key, cs, eng, Icon]) => (
            <button
              key={key}
              aria-pressed={key === target}
              onClick={() => change(key)}
            >
              {key === target && (
                <motion.i
                  layoutId="lunar-target"
                  transition={{ duration: reduce ? 0 : 0.22, ease: "easeOut" }}
                />
              )}
              <Icon />
              <span>{en ? eng : cs}</span>
            </button>
          ))}
        </div>
        <div className="lunar-actions">
          <button
            aria-label={
              en ? "Copy observation link" : "Kopírovat odkaz na pozorování"
            }
            title={
              en ? "Copy observation link" : "Kopírovat odkaz na pozorování"
            }
            onClick={share}
          >
            {shared ? <Check /> : <Link2 />}
          </button>
          <button
            aria-label={
              immersive
                ? en
                  ? "Exit theater"
                  : "Ukončit celé okno"
                : en
                  ? "Theater view"
                  : "Přes celé okno"
            }
            onClick={expand}
          >
            {immersive ? <Minimize /> : <Expand />}
          </button>
        </div>
      </div>
      <div className="lunar-copy">
        <div className="lunar-kicker">
          <Telescope />
          {free && !orbit ? (en ? "Free camera" : "Volná kamera") : info}
        </div>
        <h1>{head}</h1>
        <div className="lunar-stat">
          <div>
            <span>
              {orbit
                ? en
                  ? "Distance"
                  : "Vzdálenost"
                : moon
                  ? contact >= 0
                    ? en
                      ? "In umbra"
                      : "V plném stínu"
                    : en
                      ? "Moon lit"
                      : "Osvětleno"
                  : en
                    ? "Earth lit"
                    : "Osvětleno"}
            </span>
            <b>
              {contact >= 0 && moon && <em>{en ? "Shadow " : "Stín "}</em>}
              {hero}
            </b>
          </div>
          {!orbit && (
            <div>
              <span>{en ? "Distance" : "Vzdálenost"}</span>
              <b>{distance}</b>
            </div>
          )}
        </div>
        <p className="lunar-phase">
          <PhaseDisc fraction={sky.fraction} waning={sky.phase > 180} />
          {contact >= 0
            ? contacts[contact][+en]
            : moon
              ? label
              : (en ? "Moon · " : "Měsíc · ") + label}
        </p>
      </div>
      <div className="lunar-optics">
        {orbit ? (
          <button onClick={() => exact(!actual)} aria-pressed={actual}>
            <Scan />
            {actual
              ? en
                ? "True scale"
                : "Skutečné měřítko"
              : en
                ? "Enlarged bodies"
                : "Zvětšená tělesa"}
          </button>
        ) : ready ? (
          <button
            onClick={() => {
              mark(!showPlaces);
              if (focus) fly(-1);
            }}
            aria-pressed={showPlaces}
          >
            <Crosshair />
            {en ? "Sites" : "Místa"}
          </button>
        ) : state === "fallback" ? (
          <span>{en ? "2D mode" : "Režim 2D"}</span>
        ) : (
          <span>{en ? "Loading relief…" : "Načítám reliéf…"}</span>
        )}
        {(orbit || ready) && (
          <div>
            <button
              aria-label={en ? "Zoom out" : "Oddálit"}
              onClick={() => zoom(0.8)}
              disabled={lens.zoom <= 0.6}
            >
              <Minus />
            </button>
            <button
              aria-label={en ? "Reset camera" : "Výchozí kamera"}
              title={en ? "Reset camera" : "Výchozí kamera"}
              onClick={reset}
            >
              <RotateCcw />
            </button>
            <button
              aria-label={en ? "Zoom in" : "Přiblížit"}
              onClick={() => zoom(1.25)}
              disabled={lens.zoom >= 4}
            >
              <Plus />
            </button>
          </div>
        )}
      </div>
      {focus && showPlaces && (
        <div className="lunar-place" role="status">
          <button
            className="place-close"
            aria-label={en ? "Close" : "Zavřít"}
            onClick={() => fly(-1)}
          >
            ×
          </button>
          <b>{focus[en ? 1 : 0]}</b>{" "}
          <small>
            {num(focus[2], 2)}° · {num(focus[3], 2)}°
          </small>
          <p>{focus[en ? 5 : 4]}</p>
          <div>
            <button
              aria-label={en ? "Previous site" : "Předchozí místo"}
              onClick={() => fly((selected + sites.length - 1) % sites.length)}
            >
              <ChevronLeft />
            </button>
            {selected + 1} / {sites.length}
            <button
              aria-label={en ? "Next site" : "Další místo"}
              onClick={() => fly((selected + 1) % sites.length)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
