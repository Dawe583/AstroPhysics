import { useMemo } from "react";
import { position, geometry } from "@/lib/astro/keplerScene";

type Options = {
  a: number;
  e: number;
  tilt: number;
  phase: number;
  planet: string;
  areas: boolean;
  label: string;
};
export default function OrbitDiagram({
  a,
  e,
  tilt,
  phase,
  planet,
  areas,
  label,
}: Options) {
  const { rx, ry, k, x, ticks, point, slices } = useMemo(
    () => geometry(a, e, tilt),
    [a, e, tilt],
  );
  const angle = position(a, e, phase).angle;
  const [px, py] = point(angle);
  const trailing = point(angle - 0.68);
  const length = 49 / Math.hypot(rx * Math.sin(angle), ry * Math.cos(angle));
  const d = Math.hypot(px - x, py);
  const sunSize = Math.min(104, Math.max(32, d * 1.35));
  const planetSize = Math.min(
    planet === "saturn" ? 90 : 52,
    Math.max(15, d * 0.79),
  );
  const lightAngle = (Math.atan2(-py, x - px) * 180) / Math.PI + 155;
  return (
    <svg
      className="orbit-diagram"
      role="img"
      aria-label={label}
      viewBox="-400 -220 800 440"
    >
      <defs>
        <radialGradient id="spirit">
          <stop stopColor="#fff9cd" />
          <stop offset=".14" stopColor="#ffbf51" stopOpacity=".93" />
          <stop offset=".38" stopColor="#ff7624" stopOpacity=".31" />
          <stop offset="1" stopColor="#fb6611" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="trail"
          gradientUnits="userSpaceOnUse"
          x1={trailing[0]}
          y1={trailing[1]}
          x2={px}
          y2={py}
        >
          <stop stopColor="#58dcff" stopOpacity="0" />
          <stop offset="1" stopColor="#adfaff" />
        </linearGradient>
        <marker
          id="tip"
          markerWidth="7"
          markerHeight="7"
          refX="5"
          refY="3"
          orient="auto"
        >
          <path d="M0 0L6 3L0 6" fill="none" stroke="#90f7ff" />
        </marker>
      </defs>
      <g transform="rotate(-14)">
        <g
          transform={"scale(1 " + k + ")"}
          stroke="#a2bcff"
          fill="none"
          opacity=".19"
        >
          {[0.33, 0.66, 1, 1.33, 1.66, 2].map((n) => (
            <circle
              key={n}
              r={n * rx}
              strokeDasharray={n === 1 ? "1 5" : "2 9"}
            />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M0 0H690"
              transform={"rotate(" + i * 30 + ")"}
              strokeDasharray="1 9"
            />
          ))}
        </g>
        <path
          d={"M-" + rx + " 0H" + rx}
          stroke="#b3c5ff"
          strokeOpacity=".53"
          strokeDasharray="3 6"
        />
        {areas &&
          slices.map((path, i) => (
            <path
              d={path}
              key={i}
              fill={i ? "#86eaff" : "#b8a8ff"}
              stroke={i ? "#86eaff" : "#b8a8ff"}
              fillOpacity=".18"
            />
          ))}
        <ellipse
          rx={rx}
          ry={ry}
          stroke="#ada6ff"
          strokeWidth="1.6"
          fill="#7572ff"
          fillOpacity=".045"
        />
        {ticks.map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={i % 5 === 0 ? 2.7 : 1.55}
            fill="#e2ecff"
          />
        ))}
        <path
          d={"M" + x + ",0 L" + px + "," + py}
          strokeDasharray="3 5"
          stroke="#ffc476"
        />
        <path
          d={"M" + trailing + " A" + rx + " " + ry + " 0 0 1 " + px + "," + py}
          stroke="url(#trail)"
          strokeWidth="4"
          fill="none"
        />
        <g transform={"translate(" + x + " 0)"}>
          <circle r={sunSize * 1.46} fill="url(#spirit)" />
          <ellipse
            rx={sunSize * 2.7}
            ry={sunSize * 0.07}
            fill="url(#spirit)"
            opacity=".68"
          />
          <image
            href="/models/star.webp"
            width={sunSize}
            height={sunSize}
            x={-sunSize / 2}
            y={-sunSize / 2}
            style={{
              filter:
                "saturate(2.5) brightness(1.34) drop-shadow(0 0 7px #ff8c17)",
            }}
          />
        </g>
        <g transform={"translate(" + px + " " + py + ")"}>
          <path
            markerEnd="url(#tip)"
            d={
              "M0 0l" +
              -rx * Math.sin(angle) * length +
              " " +
              ry * Math.cos(angle) * length
            }
            strokeWidth="2"
            stroke="#90f7ff"
          />
          <image
            href={"/planets/icons/" + planet + ".webp"}
            transform={"rotate(" + lightAngle + ")"}
            x={-planetSize / 2}
            y={-planetSize / 2}
            width={planetSize}
            height={planetSize}
            style={{ filter: "drop-shadow(0 0 6px #6dbeff88)" }}
          />
        </g>
      </g>
    </svg>
  );
}
