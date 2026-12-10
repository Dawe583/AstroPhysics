import { useId, useState } from "react";
import { createPortal } from "react-dom";
import { MathFormula } from "@/components/ui/MathFormula";
import { NeuModal } from "@/components/ui/NeuModal";
import { getG, getMsun, orbitStateFromMeanAnomaly } from "@/lib/astro/orbital";
import { LENGTH_TO_M } from "@/lib/astro/units";

const SEMI_MAJOR_AXIS = LENGTH_TO_M.AU;
const GRAVITATIONAL_PARAMETER = getG() * getMsun();
const SIDES = [
  { name: "Pericentrum", meanAnomaly: 0, x: 300 },
  { name: "Apocentrum", meanAnomaly: Math.PI, x: 100 },
] as const;
type Side = (typeof SIDES)[number];

function fixedTex(value: number) {
  return value.toFixed(3).replace(".", "{,}");
}

function OrbitMeasurements() {
  const [eccentricity, setEccentricity] = useState(0.6);
  const [side, setSide] = useState<Side>(SIDES[0]);
  const sliderId = useId();
  const readoutId = useId();

  const state = orbitStateFromMeanAnomaly(
    SEMI_MAJOR_AXIS, eccentricity, side.meanAnomaly, GRAVITATIONAL_PARAMETER,
  );
  const speed = Math.hypot(state.vx, state.vy);
  const energy = speed ** 2 / 2 - GRAVITATIONAL_PARAMETER / state.radius;
  const momentum = Math.abs(state.x * state.vy - state.y * state.vx);
  const focusX = 200 + 100 * eccentricity;

  const measurements = [
    { name: "Vzdálenost", value: state.radius / SEMI_MAJOR_AXIS, unit: String.raw`\mathrm{au}` },
    { name: "Rychlost", value: speed / 1000, unit: String.raw`\mathrm{km\,s^{-1}}` },
    { name: "Měrná energie", value: energy / 1e6, unit: String.raw`\mathrm{MJ\,kg^{-1}}` },
    { name: "Měrný moment hybnosti", value: momentum / (SEMI_MAJOR_AXIS * 1000), unit: String.raw`\mathrm{au\,km\,s^{-1}}` },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-[var(--nm-muted)]">
        Porovnej dva body téže dráhy. Odhadni, které hodnoty se změní, a pak přepni z pericentra do apocentra.
        Jde o ideální dvoutělesový model s <MathFormula tex={String.raw`a=1\,\mathrm{au}`} /> a celkovou hmotností{" "}
        <MathFormula tex={String.raw`M+m=M_\odot`} />.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="nm-inset min-w-0 space-y-2 rounded-xl p-3">
          <div className="mx-auto max-w-[210px] sm:max-w-[300px]">
            <svg viewBox="70 0 260 220" className="block h-auto w-full" role="img"
              aria-label={`${eccentricity === 0 ? "Kruhová" : "Eliptická"} dráha, vybraný bod: ${side.name}`}>
              <line x1="80" x2="320" y1="110" y2="110" stroke="var(--nm-muted)" opacity=".3" strokeDasharray="4 6" />
              <ellipse cx="200" cy="110" rx="100" ry={100 * Math.sqrt(1 - eccentricity ** 2)}
                fill="none" stroke="var(--nm-accent)" strokeWidth="2" />
              <line x1={focusX} y1="110" x2={side.x} y2="110" stroke="var(--nm-tone-orange)" strokeWidth="2" />
              <circle cx={focusX} cy="110" r="5" fill="var(--nm-tone-orange)" />
              {SIDES.map((point) => (
                <g key={point.name}>
                  <circle cx={point.x} cy="110" r="4" fill="var(--nm-accent)" />
                  <circle cx={point.x} cy="110" r="10" fill="none" stroke="var(--nm-text)" strokeWidth="2"
                    style={{ opacity: side === point ? 1 : 0 }}
                    className="motion-safe:transition-opacity motion-safe:duration-200 motion-reduce:transition-none"
                    data-testid={side === point ? "orbit-marker" : undefined} />
                </g>
              ))}
            </svg>
          </div>
          <p className="text-xs text-[var(--nm-muted)]">Oranžový bod označuje ohnisko. Úsečka ukazuje měřenou vzdálenost.</p>
        </div>

        <div className="min-w-0 space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2 text-sm">
              <label htmlFor={sliderId} className="font-semibold">Excentricita</label>
              <span aria-hidden="true"><MathFormula tex={`e = ${fixedTex(eccentricity)}`} /></span>
            </div>
            <input id={sliderId} type="range" min="0" max="0.8" step="0.05" value={eccentricity}
              aria-valuetext={eccentricity.toLocaleString("cs-CZ")}
              onChange={(event) => setEccentricity(Number(event.target.value))}
              className="block h-11 w-full accent-[var(--nm-accent)]" />
          </div>

          <div role="group" aria-label="Bod na dráze" className="flex flex-wrap gap-2">
            {SIDES.map((point) => (
              <button key={point.name} type="button" onClick={() => setSide(point)} aria-pressed={side === point}
                className={`nm-btn min-h-11 px-3 text-xs font-semibold ${side === point ? "pressed text-[var(--nm-accent)]" : ""}`}>
                {point.name}
              </button>
            ))}
          </div>

          <section aria-labelledby={readoutId} className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 id={readoutId} className="text-sm font-semibold">Měření na dráze</h4>
              <p role="status" className="text-xs text-[var(--nm-muted)]">{side.name}</p>
            </div>
            <dl className="grid grid-cols-2 gap-2">
              {measurements.map(({ name, value, unit }) => (
                <div key={name} className="nm-inset min-w-0 rounded-lg p-2">
                  <dt className="text-xs text-[var(--nm-muted)]">{name}</dt>
                  <dd className="mt-1 text-sm"><MathFormula tex={`${fixedTex(value)}\\,${unit}`} /></dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <details className="obs-details">
        <summary>Zkontrolovat pozorování</summary>
        <p className="mt-2 text-sm leading-relaxed text-[var(--nm-muted)]">
          Na elipse je rychlost nejvyšší v pericentru a nejnižší v apocentru. Měrná energie a velikost měrného momentu
          hybnosti zůstanou při přechodu mezi body stejné. Pro kružnici zůstává stejná i vzdálenost a rychlost.
          Měrné veličiny jsou vztažené k redukované hmotnosti.
        </p>
        <MathFormula display tex={String.raw`\varepsilon=\frac{v^2}{2}-\frac{\mu}{r},\qquad h=|\mathbf{r}\times\mathbf{v}|,\qquad\mu=G(M+m)`}
          className="mt-2 text-sm" label="Měrná energie, měrný moment hybnosti a gravitační parametr" />
      </details>
    </div>
  );
}

export function StudyOrbitExercise() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
        className="nm-btn min-h-11 self-start px-4 text-sm font-semibold text-[var(--nm-accent)]">
        Otevřít orbitální cvičení
      </button>
      {createPortal(
        <NeuModal open={open} onClose={() => setOpen(false)} title="Co se na oběžné dráze zachovává?" wide>
          <OrbitMeasurements />
        </NeuModal>,
        document.body,
      )}
    </>
  );
}
