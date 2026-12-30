import { useState } from "react";
import { MathFormula } from "@/components/ui/MathFormula";
import { SaveFinding } from "./SaveFinding";

export function TransitExercise({
  planet,
  depth,
  en,
}: {
  planet: string;
  depth: number;
  en: boolean;
}) {
  const [value, set] = useState("");
  const [reveal, show] = useState(false);
  const percent = 100 * Math.sqrt(depth / 100);
  const answer = Number(value.replace(",", "."));
  const valid = Number.isFinite(answer) && answer > 0 && answer <= 100;
  const result = percent.toFixed(2) + " %";
  return (
    <section className="frames transit-exercise">
      <div>
        <small>
          {planet} · {en ? "Catalogue depth" : "Katalogová hloubka"} δ = {depth}{" "}
          %
        </small>
        <h2>{en ? "How large is the planet?" : "Jak velká je planeta?"}</h2>
        <p>
          {en
            ? "Estimate the planet’s radius as a percentage of the stellar radius. Use the catalogue depth, not the lowest individual measurement."
            : "Odhadni poloměr planety v procentech poloměru hvězdy. Použij katalogovou hloubku, jednotlivá měření ovlivňuje šum."}
        </p>
        <MathFormula tex="\delta \approx (R_p/R_\star)^2" display />
        <form
          className="signal-switch"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) show(true);
          }}
        >
          <label>
            Rₚ / R★ (%){" "}
            <input
              aria-label="Rₚ / R★ (%)"
              inputMode="decimal"
              value={value}
              onChange={(e) => {
                set(e.target.value);
                show(false);
              }}
            />
          </label>
          <button disabled={!valid}>
            {en ? "Check estimate" : "Ověřit odhad"}
          </button>
        </form>
        <div role="status">
          {reveal && (
            <>
              <strong>
                {Math.abs(answer - percent) < 0.05
                  ? en
                    ? "Correct within 0.05 percentage points"
                    : "Správně v toleranci 0,05 procentního bodu"
                  : en
                    ? "Compare your estimate"
                    : "Porovnej svůj odhad"}
              </strong>
              <p>
                100 × √({depth} / 100) ≈ {result}
              </p>
              <small>
                {en
                  ? "Assumes a full transit across a uniformly bright disk."
                  : "Předpokládáme úplný přechod přes rovnoměrně jasný disk."}
              </small>
              <div>
                <SaveFinding
                  title={planet + " · Rₚ / R★"}
                  tag="TESS"
                  body={
                    "NASA Exoplanet Archive · " +
                    planet +
                    "\nδ = " +
                    depth +
                    " %\nRₚ / R★ ≈ √δ ≈ " +
                    result +
                    "\n" +
                    window.location.origin +
                    "/signals?planet=" +
                    encodeURIComponent(planet)
                  }
                />
              </div>
            </>
          )}
        </div>
      </div>
      <svg
        viewBox="0 0 240 240"
        role="img"
        aria-label={
          en
            ? "Planet against star at the estimated radius ratio"
            : "Planeta před hvězdou v odhadnutém poměru poloměrů"
        }
      >
        <defs>
          <radialGradient id="disk">
            <stop stopColor="#ffecca" />
            <stop offset=".9" stopColor="#ffba72" />
            <stop offset="1" stopColor="#fa8748" />
          </radialGradient>
        </defs>
        <circle
          cx="120"
          cy="120"
          r="115"
          stroke="#feae7255"
          fill="none"
          strokeDasharray="1 4"
        />
        <circle cx="120" cy="120" r="100" fill="url(#disk)" />
        {valid && (
          <circle
            cx="120"
            cy="120"
            r={reveal ? percent : answer}
            fill="#111629"
          />
        )}
      </svg>
    </section>
  );
}
