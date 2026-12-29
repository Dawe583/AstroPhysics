import { useMemo } from "react";
import type { Vector3 } from "three";
import { day, lunarPosition, type LunarSky } from "@/lib/astro/lunar";
import { surfacePoint, type Frame, type Target } from "./lunarView";

import { places } from "./lunarData";
import { PhaseDisc } from "./PhaseDisc";
export function BasicDiscs({
  view,
  sky,
  target,
}: {
  view: Frame;
  sky: LunarSky;
  target: Target;
}) {
  const element = (v: Vector3, moon: boolean) => {
    if ((moon && target === "earth") || (!moon && target === "moon"))
      return null;
    return (
      <div
        key={String(moon)}
        style={{
          left: v.x - v.z,
          top: v.y - v.z,
          width: 2 * v.z,
          height: 2 * v.z,
        }}
      >
        {moon ? (
          <PhaseDisc fraction={sky.fraction} waning={sky.phase > 180} />
        ) : (
          <img src="/planets/earth.webp" alt="" />
        )}
      </div>
    );
  };
  const discs = [element(view.earthDisc, false), element(view.moonDisc, true)];
  return (
    <div className="lunar-preview">
      {view.moonInFront ? discs : discs.reverse()}
    </div>
  );
}

export function LunarOrbit({
  view,
  ms,
  en,
}: {
  view: Frame;
  ms: number;
  en: boolean;
}) {
  const epoch = Math.floor(ms / day);
  const trail = useMemo(
    () =>
      Array.from({ length: 165 }, (_, i) =>
        lunarPosition((epoch + 0.5 + 27.32166 * (i / 164 - 0.5)) * day),
      ),
    [epoch],
  );
  const { earthDisc: e, moonDisc: m, sun: s, scale } = view;
  const path = trail
    .map((p) => {
      const v = view.project(p);
      return v.x.toFixed(2) + "," + v.y.toFixed(2);
    })
    .join(" ");
  const a = Math.atan2(-s.y, s.x);
  return (
    <svg className="lunar-orbit" width="100%" height="100%" aria-hidden="true">
      <polyline
        points={path}
        fill="none"
        stroke="#8ab6ff"
        strokeOpacity=".87"
        strokeWidth="1.4"
      />
      <line
        x1={e.x}
        y1={e.y}
        x2={m.x}
        y2={m.y}
        stroke="#f8f6df"
        strokeDasharray="3 5"
        strokeOpacity=".85"
      />
      <g transform={`translate(${e.x},${e.y}) rotate(${(a * 180) / Math.PI})`}>
        {[-1, 0, 1].map((n) => (
          <path
            key={n}
            d={`M ${scale * 0.68} ${n * 10} h ${-scale * 0.24} l 5 -3 m -5 3 l 5 3`}
            fill="none"
            stroke="#ffda91"
            strokeOpacity=".82"
          />
        ))}
      </g>
      {[e, m].map((v, i) => (
        <g key={i}>
          <circle
            cx={v.x}
            cy={v.y}
            r={v.z + 6}
            fill="none"
            stroke={i ? "#d4d7e5" : "#a5cbff"}
            strokeOpacity=".56"
          />
          <text x={v.x} y={v.y + v.z + 24} textAnchor="middle">
            {i ? (en ? "Moon" : "Měsíc") : en ? "Earth" : "Země"}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function Sites({
  view,
  target,
  en,
  selected,
  select,
}: {
  view: Frame;
  target: "moon" | "earth";
  en: boolean;
  selected: number;
  select: (index: number) => void;
}) {
  const moon = target === "moon";
  const disc = moon ? view.moonDisc : view.earthDisc;
  const axes = (moon ? view.moonAxes : view.earthAxes).clone().transpose();
  return (
    <div className="lunar-sites">
      {places[target].map((p, i) => {
        const v = surfacePoint(p[2], p[3]).applyMatrix3(axes);
        if (v.z < 0.03) return null;
        return (
          <button
            key={i}
            style={{ left: disc.x + disc.z * v.x, top: disc.y - disc.z * v.y }}
            aria-label={p[en ? 1 : 0]}
            aria-pressed={i === selected}
            title={p[en ? 1 : 0]}
            onClick={() => select(i)}
          >
            <i />
            {i === selected && <span>{p[en ? 1 : 0]}</span>}
          </button>
        );
      })}
    </div>
  );
}
