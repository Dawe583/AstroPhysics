import { useState } from "react";
import { Link } from "react-router-dom";
import { SaveFinding } from "../SaveFinding";
import "./history.css";

// Flat LCDM. Integrating a / sqrt(Ωr + Ωm a + ΩΛ a⁴) avoids a singularity at zero.
const matter = 0.315,
  radiation = 0.000092,
  vacuum = 1 - matter - radiation;
const hubbleYears = 3.085677581491367e19 / 67.4 / 31557600;
function age(a: number) {
  const step = a / 1024;
  let sum = 0;
  for (let i = 0; i < 1024; i++) {
    const x = (i + 0.5) * step;
    sum += x / Math.sqrt(radiation + matter * x + vacuum * x ** 4);
  }
  return step * sum * hubbleYears;
}
const stops = [
  [
    100000,
    "Plazma",
    "Plasma",
    "Fotony se často rozptylují na volných elektronech.",
    "Free electrons frequently scatter photons.",
    "explosion",
  ],
  [
    matter / radiation - 1,
    "Rovnost hustot",
    "Equality",
    "Hustota hmoty se vyrovnává hustotě záření.",
    "Matter and radiation have equal energy densities.",
    "explosion",
  ],
  [
    1090,
    "Reliktní záření",
    "Last scattering",
    "Vzniká neutrální vodík. Vesmír se stává průhledným pro většinu fotonů.",
    "Neutral hydrogen forms. Most photons can travel freely.",
    "research",
  ],
  [
    100,
    "Temný věk",
    "Dark ages",
    "Plyn se ochlazuje a struktury rostou gravitací.",
    "Gas cools and gravity builds structure.",
    "dark-matter",
  ],
  [
    20,
    "První hvězdy",
    "First stars",
    "Přibližná epocha vzniku prvních hvězd z prvotního plynu.",
    "Approximate era of the first stars forming from primordial gas.",
    "star",
  ],
  [
    6,
    "Konec reionizace",
    "Late reionization",
    "Většina mezigalaktického vodíku je opět ionizována.",
    "Most intergalactic hydrogen is ionized again.",
    "nebula",
  ],
  [
    2,
    "Kosmické poledne",
    "Cosmic noon",
    "Galaxie tvoří hvězdy jedním z nejvyšších temp v historii vesmíru.",
    "Cosmic star formation is near its peak.",
    "prehled",
  ],
  [
    0.42,
    "Sluneční soustava",
    "Solar System",
    "Přibližná doba vzniku Slunce a jeho planet.",
    "Approximate time when the Sun and planets formed.",
    "systems",
  ],
  [
    0,
    "Současnost",
    "Today",
    "Dnešní měřítko je normalizované na jedničku.",
    "The present scale factor is one by convention.",
    "research",
  ],
] as const;
const logmax = Math.log10(100001);
const pos = (z: number) => 100 * (1 - Math.log10(1 + z) / logmax);
export function CosmicHistory({ en }: { en: boolean }) {
  const [cursor, set] = useState(pos(1090));
  const a = 10 ** ((cursor / 100 - 1) * logmax);
  const z = 1 / a - 1;
  const i = stops.reduce<number>(
    (best, s, k) =>
      Math.abs(pos(s[0]) - cursor) < Math.abs(pos(stops[best][0]) - cursor)
        ? k
        : best,
    0,
  );
  const stop = stops[i];
  const years = age(a);
  const fmt = (n: number) =>
    n.toLocaleString(en ? "en" : "cs", { maximumSignificantDigits: 4 });
  const time =
    fmt(years >= 1e9 ? years / 1e9 : years >= 1e6 ? years / 1e6 : years) +
    (years >= 1e9 ? " Gyr" : years >= 1e6 ? " Myr" : " yr");
  const sum = radiation + matter * a + vacuum * a ** 4;
  const shares = [radiation, matter * a, vacuum * a ** 4].map(
    (v) => (100 * v) / sum,
  );
  const names = en
    ? ["Radiation", "Matter", "Dark energy"]
    : ["Záření", "Hmota", "Temná energie"];
  return (
    <section className="cosmic-history">
      <div
        className="history-art"
        style={{
          backgroundImage:
            "linear-gradient(0deg,#070e23,transparent 95%),url(/models/" +
            stop[5] +
            (stop[5] === "nebula" ? ".svg" : ".webp") +
            ")",
        }}
      >
        <small>ΛCDM · {en ? "Nearest milestone" : "Nejbližší milník"}</small>
        <h2>{stop[en ? 2 : 1]}</h2>
        <p>{stop[en ? 4 : 3]}</p>
        <Link to={"/gallery?model=" + stop[5]}>
          {en ? "3D illustration" : "3D ilustrace"} ↗
        </Link>
      </div>
      <div className="history-panel">
        <small>
          {en ? "Age since the Big Bang" : "Stáří od velkého třesku"}
        </small>
        <output>{time}</output>
        <p>
          z ≈ {fmt(z)}　 a ≈ {fmt(a)}　 Tγ ≈ {fmt(2.7255 / a)} K
        </p>
        <label>
          {en
            ? "Expansion · logarithmic scale"
            : "Rozpínání · logaritmická stupnice"}
          <input
            type="range"
            min="0"
            max="100"
            step="any"
            value={cursor}
            aria-valuetext={time}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <div className="history-bar" aria-hidden="true">
          {shares.map((share, k) => (
            <i key={k} style={{ width: share + "%" }} />
          ))}
        </div>
        <div className="history-keys">
          {shares.map((share, k) => (
            <span key={k}>
              {names[k]} {share.toFixed(2)}%
            </span>
          ))}
        </div>
        <div className="history-steps">
          {stops.map((s, k) => (
            <button
              key={s[1]}
              aria-pressed={i === k}
              onClick={() => set(pos(s[0]))}
            >
              {s[en ? 2 : 1]}
            </button>
          ))}
        </div>
        <div className="work-actions">
          <SaveFinding
            title={"ΛCDM · " + time}
            tag="Kosmologie"
            body={[
              "H₀ = 67.4 km/s/Mpc · Ωm = 0.315 · Ωr = 0.000092",
              "z ≈ " + fmt(z),
              "a ≈ " + fmt(a),
              "Tγ ≈ " + fmt(2.7255 / a) + " K",
              ...shares.map((s, k) => names[k] + " " + s.toFixed(2) + "%"),
            ].join("\n")}
          />
          <Link to="/materials?group=1&topic=Vývoj%20vesmíru">
            {en ? "Equations" : "Vzorce"} ↗
          </Link>
        </div>
        <small>
          {en
            ? "Flat model · approximate epochs"
            : "Plochý model · orientační epochy"}{" "}
          · H₀ = 67.4 km/s/Mpc · Ωm = 0.315 · Ωr = 0.000092
        </small>
      </div>
    </section>
  );
}
