import { useId, useMemo, useState } from "react";
import { EtchedRange } from "@/components/ui/EtchedRange";
import { Link } from "react-router-dom";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { MathFormula } from "@/components/ui/MathFormula";
import { stellarSurface } from "@/lib/astro/surfaceRedshift";
import { fixedMassModels, referenceMass } from "@/lib/research/nicerData";
import { useI18n } from "@/lib/i18n/store";
import "@/styles/surface-lab.css";

const minimumRadius = 10;
const maximumRadius = 16;
const initialRadius = 12;
const scale = 8; // SVG units per kilometre in the illustration.
const x = (radius: number) => (radius - minimumRadius) / (maximumRadius - minimumRadius);
const y = (redshift: number) => 1 - redshift / .7;

function SurfacePlate({ radius, schwarzschild, description }: {
  radius: number; schwarzschild: number; description: string;
}) {
  const id = useId();
  const r = radius * scale;
  const rs = schwarzschild * scale;
  return (
    <svg className="surface-plate" viewBox="0 0 460 330" role="img" aria-label={description}>
      <defs>
        <radialGradient id={id + "-glow"}>
          <stop offset=".48" stopColor="#88e8ff" stopOpacity=".84" />
          <stop offset=".56" stopColor="#55c9e6" stopOpacity=".36" />
          <stop offset=".72" stopColor="#3a90d5" stopOpacity=".15" />
          <stop offset="1" stopColor="#1453c3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + "-disk"} cx=".37" cy=".29" r=".74">
          <stop stopColor="#fafff4" />
          <stop offset=".32" stopColor="#c6f7ff" />
          <stop offset=".79" stopColor="#59c7e4" />
          <stop offset=".945" stopColor="#2681bc" />
          <stop offset="1" stopColor="#80f2ff" />
        </radialGradient>
        <pattern id={id + "-lines"} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M0 0v4" stroke="#154971" strokeOpacity=".22" strokeWidth="1" />
        </pattern>
      </defs>
      <g transform="translate(230 160)">
        <g fill="none" stroke="#52758b" strokeWidth=".75">
          {[8, 10, 12, 14, 16, 18].map(km => <circle key={km} r={km * scale} strokeDasharray={km === 16 ? "1 0" : "2 4"} />)}
          <path d="M-203 0h406M0-157v314" strokeDasharray="2 6" />
          {Array.from({ length: 60 }, (_, i) =>
            <path key={i} d={i % 5 === 0 ? "M0-148v-8" : "M0-148v-3"} transform={`rotate(${i * 6})`} />)}
        </g>
        <circle r={r * 1.86} fill={`url(#${id}-glow)`} />
        <circle r={r} fill={`url(#${id}-disk)`} stroke="#e2fdff" strokeWidth="1.5" />
        <circle r={r} fill={`url(#${id}-lines)`} />
        <g fill="none" stroke="#174568" strokeWidth="1.4">
          <circle r={rs} strokeDasharray="4 4" />
          <path d={`M0 0h${r}m0-5v10M0 0v${rs}m-4 0h8`} />
        </g>
        <circle r={2.6} fill="#174568" />
        <g fontFamily="var(--font-mono)" fontWeight="500" fontSize="19" fill="#102f4c">
          <text x={r * .7} y="-8">R</text>
          <text x={-rs - 6} textAnchor="end" y="19">r<tspan fontSize="14" dy="4">s</tspan></text>
        </g>
      </g>
      <path d="M23 292v7h40v-7" fill="none" stroke="#c7dce5" strokeWidth="1.5" />
      <text x="23" y="284" fill="#c7dce5" fontSize="14" fontFamily="var(--font-mono)">5 km</text>
    </svg>
  );
}

function RedshiftProfile({ mass, radius, redshift, en }: { mass: number; radius: number; redshift: number; en: boolean }) {
  const path = useMemo(() => Array.from({ length: 121 }, (_, i) => {
    const trial = minimumRadius + i * (maximumRadius - minimumRadius) / 120;
    const value = stellarSurface(mass, trial).redshift;
    return `${i ? "L" : "M"}${x(trial) * 600},${y(value) * 180}`;
  }).join(" "), [mass]);
  return (
    <figure className="surface-profile">
      <figcaption>{en ? "Redshift at constant mass" : "Rudý posuv při stejné hmotnosti"}</figcaption>
      <div className="surface-curve" role="img" aria-label={en
        ? `At ${mass} solar masses, z decreases as the radius increases. At ${radius} kilometres: ${redshift.toFixed(4)}.`
        : `Při ${mass} hmotnostech Slunce klesá z s rostoucím poloměrem. Pro ${radius} kilometrů: ${redshift.toFixed(4)}.`}>
        {[0, .2, .4, .6].map(v => <div key={v} className="surface-row" style={{ top: y(v) * 100 + "%" }}>
          <span>{v.toFixed(1).replace(".", en ? "." : ",")}</span>
        </div>)}
        {[10, 12, 14, 16].map(km => <div key={km} className="surface-column" style={{ left: x(km) * 100 + "%" }}>
          <span>{km}</span>
        </div>)}
        <svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
          <path d={path} fill="none" stroke="var(--trace)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d={path + "L600 180H0Z"} fill="var(--trace)" fillOpacity=".08" />
        </svg>
        <i style={{ left: x(radius) * 100 + "%", top: y(redshift) * 100 + "%" }} />
      </div>
      <div className="surface-axis">{en ? "Radius" : "Poloměr"} (km)</div>
    </figure>
  );
}

export default function SurfaceLab() {
  const en = useI18n(s => s.language === "en");
  const [mass, setMass] = useState<number>(referenceMass);
  const [radius, setRadius] = useState<number>(initialRadius);
  const { compactness, redshift, schwarzschildKm } = stellarSurface(mass, radius);
  const fmt = (n: number, precision: number) => n.toFixed(precision).replace(".", en ? "." : ",");
  const load = (r: number) => { setMass(referenceMass); setRadius(r); };

  return (
    <section className="surface-lab" aria-labelledby="surface-title">
      <div className="surface-heading">
        <div>
          <div className="atlas-kicker">{en ? "Static model" : "Statický model"} · Schwarzschild</div>
          <h2 id="surface-title">{en ? "Light leaving a neutron star" : "Světlo z neutronové hvězdy"}</h2>
        </div>
        <Link className="atlas-action" to="/research?tab=nicer">{en ? "NICER study" : "Studie NICER"} <AtlasIcon.arrow size={17} /></Link>
      </div>

      <div className="surface-bench">
        <figure className="surface-viewport">
          <SurfacePlate radius={radius} schwarzschild={schwarzschildKm}
            description={en ? `Illustrative radius ${fmt(radius, 4)} km, Schwarzschild radius ${fmt(schwarzschildKm, 4)} km.`
              : `Ilustrační poloměr ${fmt(radius, 4)} km, Schwarzschildův poloměr ${fmt(schwarzschildKm, 4)} km.`} />
          <figcaption>{en ? "Scale diagram. The dashed circle is a reference radius, not an interior horizon." :
            "Schéma v měřítku. Přerušovaný kruh značí srovnávací poloměr, ne horizont uvnitř hvězdy."}</figcaption>
        </figure>

        <div className="surface-console">
          <div className="surface-output">
            <span>{en ? "Surface redshift" : "Gravitační rudý posuv"}</span>
            <output data-testid="surface-redshift" htmlFor="surface-mass surface-radius">z = {fmt(redshift, 4)}</output>
          </div>
          <div className="surface-fader">
            <label htmlFor="surface-mass">{en ? "Mass" : "Hmotnost"}</label>
            <span>{fmt(mass, 3)} M☉</span>
            <EtchedRange id="surface-mass" min={1} max={2.1} step={.001} value={mass}
              aria-valuetext={fmt(mass, 3) + (en ? " solar masses" : " hmotností Slunce")}
              onChange={event => setMass(event.currentTarget.valueAsNumber)} />
          </div>
          <div className="surface-fader">
            <label htmlFor="surface-radius">{en ? "Radius" : "Poloměr"}</label>
            <span data-testid="radius-value">{fmt(radius, 4)} km</span>
            <EtchedRange id="surface-radius" min={minimumRadius} max={maximumRadius} step="any" value={radius}
              aria-valuetext={fmt(radius, 4) + " km"}
              onChange={event => setRadius(Number(event.currentTarget.valueAsNumber.toFixed(4)))} />
          </div>
          <dl className="surface-tally">
            <div><dt>{en ? "Compactness" : "Kompaktnost"} C</dt><dd>{fmt(compactness, 4)}</dd></div>
            <div><dt>{en ? "Schwarzschild radius" : "Schwarzschildův poloměr"}</dt><dd>{fmt(schwarzschildKm, 4)} km</dd></div>
          </dl>
        </div>

        <div className="surface-references">
          <div>
            <h3>{en ? "Load a static EOS model" : "Načíst statický model EOS"}</h3>
            <p>{en ? "Study table 01, fixed mass" : "Tabulka 01 studie, pevná hmotnost"} {fmt(referenceMass, 3)} M☉</p>
          </div>
          <div className="surface-presets">
            {fixedMassModels.map(model => (
              <button type="button" className="nm-btn" key={model.name} onClick={() => load(model.radiusKm)}
                aria-pressed={mass === referenceMass && radius === model.radiusKm}>{model.name}</button>
            ))}
            <button type="button" className="nm-btn nm-btn-ghost" onClick={() => load(initialRadius)}><AtlasIcon.reset size={17} />{en ? "Reset" : "Obnovit"}</button>
          </div>
        </div>
      </div>

      <div className="surface-reading">
        <RedshiftProfile mass={mass} radius={radius} redshift={redshift} en={en} />
        <div>
          <h3>{en ? "What reaches a distant observer?" : "Co pozorujeme v nekonečnu?"}</h3>
          <p>{en ? "A photon emitted at 500 nm near the surface would arrive at a wavelength of " : "Foton vyzářený na povrchu při vlnové délce 500 nm dorazí s vlnovou délkou "}
            <strong>{fmt(500 * (1 + redshift), 1)} nm</strong>.</p>
          <MathFormula display tex={String.raw`1+z=\frac{\lambda_{\infty}}{\lambda_{\rm em}}=\left(1-2C\right)^{-1/2}`} />
          <MathFormula display tex={String.raw`C=\frac{GM}{Rc^2},\quad r_s=\frac{2GM}{c^2}`} />
          <p>{en ? "This is a nonrotating spherical exterior, not a NICER measurement. Free adjustment does not guarantee a stable stellar interior." :
            "Počítáme s kulovou nerotující hvězdou, nikoli s měřením NICER. Volná kombinace hmotnosti a poloměru nezaručuje stabilní nitro."}</p>
          <a className="atlas-action" target="_blank" rel="noopener noreferrer" href="https://arxiv.org/pdf/2101.00415#page=16">
            {en ? "Derivation · Eq. 3.8" : "Odvození · rovnice 3.8"} <AtlasIcon.external size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
