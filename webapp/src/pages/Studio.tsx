import { CosmicHistory } from "@/components/space/CosmicHistory";
import {Derivation} from "@/components/space/Derivation";
import {PhotonOrbit} from "@/components/space/PhotonOrbit";
import { useState, useEffect, useRef, useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Star, Maximize, Download, Pause, Play } from "lucide-react";
import {
  Body,
  Observer,
  Equator,
  Horizon,
  MoonPhase,
  SearchRiseSet,
} from "astronomy-engine";
import { stations } from "@/lib/studio";
import { useI18n } from "@/lib/i18n/store";
import { lightClock } from "@/components/space/lightClock";
import { Stage } from "@/components/space/Scene";
import type { Model } from "@/components/space/models";
import {NightPlan} from "@/components/space/NightPlan";
import { SolarAtlas } from "@/components/space/SolarAtlas";
import Lens from "@/components/space/Lens";
import { MathFormula } from "@/components/ui/MathFormula";
import planets from "@/data/exo-mass-radius.json";
import papers from "@/data/paper-catalog.json";
import "@/styles/studio.css";

function range(
  label: string,
  n: number,
  set: (n: number) => void,
  min = 0,
  max = 100,
  step = 1,
) {
  return (
    <label>
      {label} <output>{n}</output>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={n}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
function Chart({ fn, pos }: { fn: (x: number) => number; pos: number }) {
  const values = Array.from({ length: 201 }, (_, i) => fn(i / 200));
  const high = Math.max(...values),
    low = Math.min(...values);
  const y = (x: number) => 112 - (101 * (fn(x) - low)) / (high - low || 1);
  return (
    <svg viewBox="0 0 400 126" role="img" aria-label="f(x)">
      {[12, 37, 62, 87, 112].map((i) => (
        <path key={i} d={`M0 ${i}h400`} stroke="currentColor" opacity=".18" />
      ))}
      <polyline
        fill="none"
        stroke="var(--nm-accent)"
        strokeWidth="2"
        points={values.map((_, i) => i * 2 + "," + y(i / 200)).join(" ")}
      />
      <circle cx={pos * 400} cy={y(pos)} r="5" fill="currentColor" />
    </svg>
  );
}
function Live({ en }: { en: boolean }) {
  const [coords, set] = useState([50.08, 14.44]),
    [now, tick] = useState(() => new Date()),
    [message, msg] = useState("");
  useEffect(() => {
    const t = setInterval(() => tick(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  const obs = new Observer(coords[0], coords[1], 0);
  return (
    <>
      <small>{coords[0]===50.08 && coords[1]===14.44 ? (en?"Default site · Prague":"Výchozí místo · Praha") : (en?"Your location":"Tvoje poloha")}</small>
      <Link to="/sky">{en ? "Sky map" : "Hvězdná mapa"} ↗</Link>
      <Link to="/lab?tab=pozorovani">{en ? "Satellite tracks" : "Dráhy družic"} ↗</Link>
      <button
        onClick={() =>
          navigator.geolocation ? navigator.geolocation.getCurrentPosition(
            (p) => {
              set([p.coords.latitude, p.coords.longitude]);
              msg("");
            },
            () => msg(en ? "Location unavailable" : "Poloha nedostupná"),
            {timeout: 10000},
          ) : msg(en ? "Location unavailable" : "Poloha nedostupná")
        }
      >
        {en ? "Use location" : "Použít moji polohu"}
      </button>
      <p>
        {coords.map((x) => x.toFixed(2) + "°").join("  ")} ·{" "}
        {now.toLocaleString()} {message}
      </p>
      <NightPlan now={now} coords={coords} en={en}/>
      <h2>{en ? "Sky now" : "Obloha právě teď"} · {now.toLocaleTimeString(en ? "en-GB" : "cs-CZ", {hour:"2-digit", minute:"2-digit"})}</h2>
      <strong>
        ☾ {Math.round(50 * (1 - Math.cos((MoonPhase(now) * Math.PI) / 180)))} %
      </strong>
      <small>
        {en
          ? "Elevation · azimuth · next rise"
          : "Výška · azimut · další východ"}
      </small>
      {[
        Body.Sun,
        Body.Moon,
        Body.Mercury,
        Body.Venus,
        Body.Mars,
        Body.Jupiter,
        Body.Saturn,
        Body.Uranus,
        Body.Neptune,
      ].map((body) => {
        const p = Equator(body, now, obs, true, true),
          h = Horizon(now, obs, p.ra, p.dec, "normal");
        const rise = SearchRiseSet(body, obs, 1, now, 2);
        return (
          <p key={body}>
            {h.altitude > 0 ? "●" : "○"} {body}　{h.altitude.toFixed(1)}° ·{" "}
            {h.azimuth.toFixed()}° ·{" "}
            {rise?.date.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }) ?? "—"}
          </p>
        );
      })}
    </>
  );
}
const scales = [
  "Earth · 12 742 km",
  "Solar System · 60 AU",
  "Milky Way · ~100 000 ly",
  "Local Group · ~10 Mly",
  "Cosmic web · ~1 Gly",
  "Observable universe · ~93 Gly",
];
const epochs = [
  "Big Bang",
  "Recombination · 380 kyr",
  "First stars · ~0.2 Gyr",
  "Galaxies · ~1 Gyr",
  "Solar System · ~9.2 Gyr",
  "Today · 13.8 Gyr",
  "Heat death · ?",
];
const missions = [
  "Voyager 1 · 1977",
  "Voyager 2 · 1977",
  "Hubble · 1990",
  "Parker Solar Probe · 2018",
  "Perseverance · 2020",
  "Webb · 2021",
];
const links = [
  "voyager/voyager-1",
  "voyager/voyager-2",
  "hubble",
  "parker-solar-probe",
  "mars-2020-perseverance",
  "webb",
];
const equations = [
  ["E=mc^2", "m · kg", "J", (x: number) => x * 299792458 ** 2],
  ["r_s=2GM/c^2", "M · M☉", "km", (x: number) => 2.95325 * x],
  ["T=\\sqrt{a^3}", "a · AU (1 M☉)", "yr", (x: number) => x ** 1.5],
  [
    "\\gamma=(1-v^2/c^2)^{-1/2}",
    "v · % c",
    "×",
    (x: number) => 1 / Math.sqrt(1 - (x / 100) ** 2),
  ],
  ["\\lambda_{max}=b/T", "T · kK", "nm", (x: number) => 2897.77 / x],
] as const;
const sims: [string, Model][] = [
  ["Gravitational waves", "/gw"],
  ["Galaxy collision", "/collision"],
  ["N-body", "/nbody"],
  ["Dark matter", "/dark-matter"],
  ["Pulsar", "/pulsar"],
  ["Wormhole", "/wormhole"],
  ["Supernova", "/explosion"],
  ["Cosmic web", "/research"],
  ["Relativity", "/clock"],
  ["Spectroscopy", "/learn"],
  ["Kepler", "/materials"],
  ["Planet interior", "/interior"],
];
function Desk({ id, en }: { id: string; en: boolean }) {
  const [params]=useSearchParams();
  const preset=id==="sandbox"?params.get("model"):null;
  const [x, X] = useState(preset==="clock"?60:40),
    [y, Y] = useState(50),
    [z, Z] = useState(20),
    [i, I] = useState(()=>Math.max(0,sims.findIndex(([,key])=>key.slice(1)===preset))),
    [q, Q] = useState(""),
    [play, P] = useState(
      () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  const [note, N] = useState(() => localStorage.getItem("desk:" + id) || "");
  const stage = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const list = useMemo(
    () =>
      planets.planets
        .filter((p) => String(p[0]).toLowerCase().includes(q.toLowerCase()))
        .slice(0, 100),
    [q],
  );
  const [second, compare] = useState(0);
  const topics = useMemo(
    () => Array.from(new Set(papers.flatMap((p) => p.topics))),
    [],
  );
  let model: Model = "/systems",
    panel,
    art;
  function choose(items: string[]) {
    return (
      <select
        aria-label="Selection"
        value={i}
        onChange={(e) => I(+e.target.value)}
      >
        {items.map((s, k) => (
          <option value={k} key={k}>
            {s}
          </option>
        ))}
      </select>
    );
  }
  if (id === "lens") {
    const mass = 10 ** (x / 10);
    art = still ? (
      <img className="lens" style={{ objectFit: "contain" }} src="/planets/hole.webp"
        alt={en ? "Black hole and accretion disk" : "Černá díra a akreční disk"} />
    ) : (
      <Lens
        onStill={setStill}
        manual
        playing={play}
        tilt={0.08 + z * 0.006}
        spin={y / 100}
        zoom={0.78 + x * 0.005}
      />
    );
    panel = (
      <>
        <strong>{(2.95325 * mass).toPrecision(4)} km</strong>
        <small>Schwarzschild · {mass.toPrecision(3)} M☉</small>
        {range("log₁₀ M × 10", x, X)}
        {still ? (
          <small>{en ? "Static illustration. Canvas is unavailable." : "Statická ilustrace. Prohlížeč nepodporuje Canvas."}</small>
        ) : (
          <>
            {range(en ? "Disk speed" : "Rychlost disku", y, Y)}
            {range(en ? "Inclination" : "Náklon", z, Z)}
          </>
        )}
        {range("r / rₛ", i+2, n=>I(n-2),2,30)}
        <small>Δτ / Δt = {Math.sqrt(1-1/(i+2)).toFixed(4)} · {en?"stationary clock":"nehybné hodiny"}</small>
        {!still && (
          <button onClick={() => P(!play)}>
            {play ? <Pause /> : <Play />}
            {play ? (en ? "Pause" : "Pauza") : en ? "Play" : "Spustit"}
          </button>
        )}
        <p>
          {en
            ? "Approximate lensing. Radius assumes zero spin."
            : "Přibližné čočkování. Poloměr platí pro nerotující černou díru."}
        </p>
        <PhotonOrbit en={en}/>
        <Link to="/compact-objects">Atlas ↗</Link>
      </>
    );
  } else if (id === "math") {
    const [tex, label, unit, fn] = equations[i];
    model = (
      ["/", "/compact-objects", "/materials", "/clock", "/learn"] as Model[]
    )[i];
    panel = (
      <>
        {choose(["Einstein", "Schwarzschild", "Kepler", "Lorentz", "Wien"])}
        <MathFormula tex={tex} display />
        {range(label, x, X, 1, 99, 0.1)}
        <strong>
          {fn(x).toPrecision(5)} {unit}
        </strong>
        <Chart fn={(t) => fn(t * 98 + 1)} pos={(x - 1) / 98} />
        <small>1 – 99 · {label}</small>
        <Derivation i={i} en={en}/>
        <Link to="/materials">{en ? "Examples" : "Řešené příklady"} ↗</Link>
      </>
    );
  } else if (id === "live") {
    panel = <Live en={en} />;
  } else if (id === "worlds") {
    const p = list[i];
    model = "/world";
    panel = (
      <>
        <input
          type="search"
          placeholder="NASA · 6 402"
          value={q}
          onChange={(e) => {
            Q(e.target.value);
            I(0);
            compare(0);
          }}
        />
        {p ? (
          <>
            {choose(list.map((p) => String(p[0])))}
            <strong>{p[0]}</strong>
            <p>
              {p[1]} M⊕ · {p[2]} R⊕ · {p[3]}
            </p>
            <label>
              {en ? "Compare radius" : "Porovnat poloměr"}
              <select value={second} onChange={(e) => compare(+e.target.value)}>
                {list.map((planet, j) => (
                  <option key={j} value={j}>
                    {planet[0]}
                  </option>
                ))}
              </select>
            </label>
            <svg viewBox="0 0 300 145">
              {[Number(p[2]), Number((list[second] ?? p)[2])].map((r, j) => (
                <circle
                  key={j}
                  cx={75 + 150 * j}
                  cy={72}
                  r={Math.max(
                    1,
                    (65 * r) /
                      Math.max(Number(p[2]), Number((list[second] ?? p)[2])),
                  )}
                  stroke="currentColor"
                  fill={j ? "var(--nm-accent)" : "var(--nm-muted)"}
                />
              ))}
            </svg>
            {range("R★ · % R☉", x, X, 10, 200)}
            <Chart
              pos={0.5}
              fn={(t) =>
                1 -
                Math.min(1, (Number(p[2]) / (1.091 * x)) ** 2) *
                  Math.min(1, Math.max(0, (0.28 - Math.abs(t - 0.5)) * 18))
              }
            />
            <small>
              {en ? "Ideal central transit" : "Ideální centrální tranzit"} ·{" "}
              {Math.min(
                100,
                100 * (Number(p[2]) / (1.091 * x)) ** 2,
              ).toPrecision(3)}{" "}
              %
            </small>
          </>
        ) : (
          <p>0</p>
        )}
        <Link to="/systems">Atlas ↗</Link>
      </>
    );
  } else if (id === "network") {
    model = "/research";
    const hits = papers.filter((p) => p.topics.includes(topics[i]));
    const related = Array.from(new Set(hits.flatMap((p) => p.topics)))
      .filter((t) => t !== topics[i])
      .slice(0, 10);
    art = (
      <div className="paper-graph">
        <svg viewBox="0 0 420 340">
          {related.map((t, j) => {
            const angle = (j * 2 * Math.PI) / related.length,
              dx = 210 + 132 * Math.cos(angle),
              dy = 170 + 130 * Math.sin(angle);
            const activate = () => I(topics.indexOf(t));
            return (
              <g
                key={t}
                role="button"
                aria-label={t}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") activate();
                }}
                onClick={activate}
              >
                <path d={`M210 170 L${dx} ${dy}`} stroke="#8098a8" />
                <circle
                  cx={dx}
                  cy={dy}
                  r={
                    9 +
                    Math.sqrt(hits.filter((p) => p.topics.includes(t)).length) *
                      3
                  }
                  fill="#dfbc8e"
                />
                <text x={dx} y={dy + 32}>
                  {t.slice(0, 19)}
                </text>
              </g>
            );
          })}
          <circle cx="210" cy="170" r="29" fill="#728ba3" />
          <text x="210" y="175">
            {hits.length}
          </text>
          <text x="210" y="220">
            {topics[i].slice(0, 24)}
          </text>
        </svg>
      </div>
    );
    panel = (
      <>
        {choose(topics)}
        <strong>
          {hits.length} × {topics[i]}
        </strong>
        {hits.map((p) => (
          <article key={p.title}>
            {p.title} · {p.year}
            {p.doi && (
              <a
                target="_blank"
                rel="noreferrer"
                href={"https://doi.org/" + p.doi}
              >
                DOI ↗
              </a>
            )}
            <div>
              {p.topics.map((t) => (
                <button key={t} onClick={() => I(topics.indexOf(t))}>
                  {t}
                </button>
              ))}
            </div>
          </article>
        ))}
        <Link to="/archive">{en ? "Archive" : "Archiv"} ↗</Link>
      </>
    );
  } else if (id === "stars") {
    const stages = [
      "Nebula",
      "Protostar",
      "Main sequence",
      x >= 9 ? "Red supergiant" : "Red giant",
      x >= 9 ? "Supernova" : "Planetary nebula",
      x < 9 ? "White dwarf" : x < 25 ? "Neutron star" : "Black hole",
    ];
    model = (
      [
        "/resources",
        "/star",
        "/star",
        "/star",
        "/explosion",
        x >= 25 ? "/compact-objects" : x >= 9 ? "/pulsar" : "/star",
      ] as Model[]
    )[i];
    panel = (
      <>
        {range("M☉", x, X, 1, 60)}
        {range(en ? "Stage" : "Fáze", i, I, 0, 5)}
        <strong>{stages[i]}</strong>
        <p>
          {en
            ? "Illustrative mass thresholds"
            : "Orientační hmotnostní hranice"}
        </p>
        <small>H–R · log L/L☉ ↑ · T ↓</small>
        <Chart
          fn={(t) => Math.log10((60 - 59 * t) ** 3.5)}
          pos={(60 - x) / 59}
        />
        <small>
          L ∝ M³·⁵ ·{" "}
          {en ? "Main sequence approximation" : "Odhad pro hlavní posloupnost"}
        </small>
      </>
    );
  } else if (id === "sandbox") {
    model = sims[i][1];
    const label=(index:number)=>en?sims[index][0]:["Gravitační vlny","Srážka galaxií","Gravitační soustava","Temná hmota","Pulsar","Červí díra","Supernova","Kosmická síť","Relativita","Spektroskopie","Keplerovy dráhy","Řez planetou"][index];
    panel = (
      <>
        {choose(sims.map((_,k) => label(k)))}
        <strong>{label(i)}</strong>
        {i === 8 && (
          <>
            {range("v · % c", x, X, 0, 99)}
            <p>γ = {lightClock(x).gamma.toFixed(4)} · Δt = {(2*lightClock(x).gamma).toFixed(3)} s</p>
            <small>{en?"Press play to trace a photon between moving mirrors one light-second apart. One round trip takes 2 s in the clock frame.":"Spusť animaci fotonu mezi zrcadly vzdálenými jednu světelnou sekundu. Cesta tam a zpět trvá v soustavě hodin 2 s."}</small>
            <Chart fn={(t) => Math.sqrt(1 - t * t)} pos={x / 100} />
          </>
        )}
        {i === 9 && (
          <>
            {range("T · kK", y, Y, 1, 80)}
            <Chart
              fn={(t) =>
                1 / ((0.1 + t) ** 5 * Math.expm1(14.388 / ((0.1 + t) * y)))
              }
              pos={Math.min(1, Math.max(0, 2.898 / y - 0.1))}
            />
            <small>100 – 1100 nm · λₘₐₓ = {(2898 / y).toFixed(1)} nm</small>
          </>
        )}
        {i === 10 && (
          <>
            {range("a · AU", x, X, 1, 80)}
            <p>T = {(x ** 1.5).toFixed(2)} yr · 1 M☉</p>
          </>
        )}
        <Link to={"/gallery?model="+model.slice(1)}>
          Atlas ↗
        </Link>
      </>
    );
  } else {
    const data = id === "epoch" ? epochs : id === "mission" ? missions : scales;
    const routes: Model[] =
      id === "epoch"
        ? [
            "/",
            "/resources",
            "/",
            "/prehled",
            "/systems",
            "/research",
            "/dark-matter",
          ]
        : id === "mission"
          ? ["/install", "/install", "/projects", "/", "/viz", "/projects"]
          : [
              "/viz",
              "/systems",
              "/prehled",
              "/resources",
              "/research",
              "/dark-matter",
            ];
    model = routes[i];
    panel = (
      <>
        {choose(data)}
        {range(en ? "Step" : "Krok", i, I, 0, data.length - 1)}
        <strong>{data[i]}</strong>
        {id === "mission" && (
          <a
            href={"https://science.nasa.gov/mission/" + links[i] + "/"}
            target="_blank"
            rel="noreferrer"
          >
            NASA ↗
          </a>
        )}
      </>
    );
  }
  return (
    <div className="desk">
      <div>
        <div className="studio-stage" ref={stage}>
          {art ?? <Stage key={model} route={model} inline clockSpeed={x} variant={id==="stars"?i:id==="worlds"?[.8,1.8,6].filter(n=>Number(list[i]?.[2])>n).length:0}/>}
        </div>
        <div className="toolrow">
          <small>{model==="/clock" ? (en?"Calculation · lab frame":"Výpočet · laboratorní soustava") : en ? "Illustrative model" : "Ilustrační model"}</small>
          <button onClick={() => stage.current?.requestFullscreen?.()}>
            <Maximize size={16} /> {en ? "Focus" : "Prezentace"}
          </button>
          <button
            onClick={() => {
              if (still) {
                const link = document.createElement("a");
                link.href = "/planets/hole.webp";
                link.download = "lens.webp";
                link.click();
                return;
              }
              const c = stage.current?.querySelector("canvas");
              if (!c) {
                const svg = stage.current?.querySelector("svg");
                if (svg) {
                  const a = document.createElement("a");
                  a.href =
                    "data:image/svg+xml;charset=utf-8," +
                    encodeURIComponent(
                      new XMLSerializer().serializeToString(svg),
                    );
                  a.download = "graph.svg";
                  a.click();
                }
              }
              if (c) {
                const a = document.createElement("a");
                a.href = c.toDataURL();
                a.download = id + ".png";
                a.click();
              }
            }}
          >
            <Download size={16} /> {still ? "WebP" : id === "network" ? "SVG" : "PNG"}
          </button>
        </div>
      </div>
      <aside>
        {panel}
        <textarea
          value={note}
          placeholder={en ? "Local notes" : "Místní poznámky"}
          onChange={(e) => {
            N(e.target.value);
            localStorage.setItem("desk:" + id, e.target.value);
          }}
        />
      </aside>
    </div>
  );
}
export default function Studio() {
  const en = useI18n((s) => s.language === "en"),
    { station } = useParams();
  const active = stations.find((s) => s[0] === station) ?? stations[0];
  const [side, change] = useState("");
  const [favorites, set] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem("station-picks") || "[]"),
  );
  const id = active[0],
    pinned = favorites.includes(id);
  return (
    <section className="studio">
      <div className="edition-title">
        <h1>{active[en ? 2 : 1]}</h1>
        <button
          aria-pressed={pinned}
          onClick={() => {
            navigator.vibrate?.(12);
            const next = pinned
              ? favorites.filter((f) => f !== id)
              : [...favorites, id];
            set(next);
            localStorage.setItem("station-picks", JSON.stringify(next));
          }}
        >
          <Star size={16} />
          {en ? "Favorite" : "Oblíbené"}
        </button>
      </div>
      <nav className="station-strip">
        {stations.map((s) => (
          <Link
            onClick={() => change("")}
            aria-current={s === active ? "page" : undefined}
            key={s[0]}
            to={"/studio/" + s[0]}
          >
            {favorites.includes(s[0]) ? "★ " : ""}
            {s[en ? 2 : 1]}
          </Link>
        ))}
      </nav>
      <div className={side ? "workspaces" : ""}>
        <div className="studio-workspace">
          {id==="epoch"&&<CosmicHistory en={en}/>}
          {id === "scale" && <Link className="atlas-action" to="/universe">Universe Explorer ↗</Link>}
          {id === "scale" && <SolarAtlas en={en} />}
          {id==="epoch"?<details className="epoch-scenes"><summary>{en?"Illustrative 3D scenes":"Ilustrační 3D scény"}</summary><Desk id={id} key={id} en={en}/></details>:<Desk id={id} key={id} en={en} />}
        </div>
        {side && (
          <div>
            <h2>{stations.find((s) => s[0] === side)?.[en ? 2 : 1]}</h2>
            {side === "scale" && <SolarAtlas en={en} />}
            {side==="epoch"?<CosmicHistory en={en}/>:<Desk id={side} key={"second" + side} en={en} />}
          </div>
        )}
      </div>
      <select
        className="side-select"
        aria-label={en ? "Second panel" : "Druhý panel"}
        value={side}
        onChange={(e) => change(e.target.value)}
      >
        <option value="">{en ? "+ Second panel" : "+ Druhý panel"}</option>
        {stations
          .filter((s) => s[0] !== id)
          .map((s) => (
            <option key={s[0]} value={s[0]}>
              {s[en ? 2 : 1]}
            </option>
          ))}
      </select>
    </section>
  );
}
