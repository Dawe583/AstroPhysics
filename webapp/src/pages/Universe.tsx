import { useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n/store";
import { Stage } from "@/components/space/Scene";
import type { Model } from "@/components/space/models";
import "./universe.css";

const stops: [string, string, number, Model | null, string][] = [
  [
    "Proton · průměr nábojového rozložení",
    "Proton · twice the charge radius",
    1.68e-15,
    null,
    "/learn",
  ],
  [
    "Vodík · dva Bohrovy poloměry",
    "Hydrogen · two Bohr radii",
    1.058e-10,
    "/lab",
    "/lab",
  ],
  [
    "Člověk · příklad výšky",
    "Human · example height",
    1.75,
    null,
    "/materials",
  ],
  [
    "Země · střední průměr",
    "Earth · mean diameter",
    1.2742e7,
    "/world",
    "/?planet=earth",
  ],
  ["Slunce · průměr", "Sun · diameter", 1.3914e9, "/star", "/studio/stars"],
  [
    "Dráha Země · velká poloosa",
    "Earth orbit · semimajor axis",
    1.496e11,
    "/materials",
    "/kepler",
  ],
  [
    "Dráha Neptunu · průměr",
    "Neptune orbit · diameter",
    9e12,
    "/systems",
    "/studio/scale",
  ],
  ["Světelný rok", "Light-year", 9.461e15, "/clock", "/sky"],
  [
    "Mléčná dráha · hvězdný disk",
    "Milky Way · stellar disk",
    9.46e20,
    "/prehled",
    "/gallery?model=prehled",
  ],
  [
    "Místní skupina · rozsah",
    "Local Group · extent",
    9.46e22,
    "/collision",
    "/gallery?model=collision",
  ],
  [
    "Pozorovatelný vesmír · dnešní průměr",
    "Observable universe · present diameter",
    8.8e26,
    "/research",
    "/studio/epoch",
  ],
];
export default function Universe() {
  const en = useI18n((s) => s.language === "en");
  const [power, set] = useState(Math.log10(stops[3][2]));
  const length = 10 ** power;
  const index = stops.reduce(
    (best, row, i) =>
      Math.abs(Math.log10(row[2]) - power) <
      Math.abs(Math.log10(stops[best][2]) - power)
        ? i
        : best,
    0,
  );
  const [cs, title, size, model, url] = stops[index];
  const format = (x: number) =>
    x.toLocaleString(en ? "en" : "cs", {
      maximumSignificantDigits: 3,
      notation: "scientific",
    });
  const jump = (i: number) => set(Math.log10(stops[i][2]));
  return (
    <section className="cosmic-scale">
      <header>
        <Link to="/studio/scale">
          ← {en ? "Solar atlas" : "Atlas soustavy"}
        </Link>
        <span>
          {String(index + 1).padStart(2, "0")} / {stops.length}
        </span>
      </header>
      <h1>Universe Explorer</h1>
      <div className="scale-view">
        <div className="scale-object">
          {model ? (
            <Stage
              key={model}
              route={model}
              inline
              variant={model === "/world" ? 1 : 0}
            />
          ) : (
            <svg viewBox="0 0 300 260" role="img" aria-label={en ? title : cs}>
              {index === 0 ? (
                <>
                  {["#77f1ff", "#ffc680", "#fe96be"].map((c, i) => (
                    <ellipse
                      key={c}
                      cx="150"
                      cy="130"
                      rx="98"
                      ry="38"
                      fill={c}
                      fillOpacity=".15"
                      stroke={c}
                      transform={`rotate(${i * 60} 150 130)`}
                    />
                  ))}
                </>
              ) : (
                <g fill="#b5ecff">
                  <circle cx="150" cy="44" r="15" />
                  <path d="M130 67Q150 57 170 67L198 137L189 140L167 96L164 148L174 228H159L150 158L141 228H126L136 148L133 96L111 140L102 137Z" />
                </g>
              )}
            </svg>
          )}
        </div>
        <div className="scale-caption">
          <small>{en ? "Nearest reference" : "Nejbližší měřítko"}</small>
          <h2>{en ? title : cs}</h2>
          <strong>≈ {format(size)} m</strong>
          <p>
            {en ? "Selected length / reference" : "Zvolená délka / měřítko"} ≈{" "}
            {format(length / size)}×
          </p>
          <small>
            {en
              ? "Illustrative models shown at independent scales."
              : "Ilustrační modely mají vlastní měřítko."}
          </small>
          <output>
            {en ? "Vacuum crossing time" : "Doba průletu ve vakuu"} · t = L / c
            ≈ {format(length / 299792458)} s
          </output>
          {power > 22 && (
            <small>
              {en
                ? "Fixed distance, ignoring cosmic expansion."
                : "Pevná vzdálenost bez rozpínání vesmíru."}
            </small>
          )}
          <Link to={url}>{en ? "Explore topic" : "Prozkoumat téma"} ↗</Link>
        </div>
      </div>
      <label>
        {en ? "Length" : "Délka"} · {format(length)} m
        <input
          type="range"
          min="-15"
          max="27"
          step=".001"
          value={power}
          onChange={(e) => set(e.target.valueAsNumber)}
          aria-valuetext={format(length) + " m"}
        />
      </label>
      <div className="scale-ticks">
        {[-15, -8, -1, 6, 13, 20, 27].map((n) => (
          <span key={n}>
            10<sup>{n}</sup>
          </span>
        ))}
      </div>
      <nav>
        {stops.map((s, i) => (
          <button key={s[0]} aria-pressed={i === index} onClick={() => jump(i)}>
            {s[en ? 1 : 0].split(" · ")[0]}
          </button>
        ))}
      </nav>
    </section>
  );
}
