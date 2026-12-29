import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  RotateCcw,
  Search,
  ChevronRight,
  Download,
} from "lucide-react";
import { motion } from "framer-motion";
import { series } from "@/lib/experiments";
import { useI18n } from "@/lib/i18n/store";
import { fold } from "@/components/layout/destinations";
import type { Experiment } from "@/lib/experiments/types";
import "@/styles/experiments.css";

const chapters = [
  ["Dráhy", "Orbits", "planets/orbit", "/kepler", "#b8aeff"],
  ["Planety", "Planets", "planets/earth", "/gallery?model=interior", "#7ecaff"],
  ["Hvězdy", "Stars", "models/star", "/studio/stars", "#ffbf81"],
  ["Relativita", "Relativity", "planets/hole", "/studio/lens", "#ffa188"],
  ["Optika", "Optics", "planets/sky", "/sky", "#81e1fa"],
  ["Vlnění", "Waves", "models/pulsar", "/gw", "#75e4c4"],
  [
    "Vesmír",
    "Cosmos",
    "models/collision",
    "/gallery?model=collision",
    "#ef9bef",
  ],
  ["Mise", "Missions", "models/install", "/studio/mission", "#ffda82"],
];
const all = series.flat();
const two = (n: number) => String(n).padStart(2, "0");
function Bench({
  item,
  lang,
  chapter,
  stepModel,
}: {
  item: Experiment;
  lang: 0 | 1;
  chapter: string[];
  stepModel: (direction: number) => void;
}) {
  const [min, initial, max] = item.range;
  const [x, set] = useState(initial);
  const en = lang === 1;
  const f = (v: number) =>
    v.toLocaleString(en ? "en-US" : "cs-CZ", { maximumSignificantDigits: 5 });
  const intervals = item.id === "stack" ? max - min : 200;
  const points = useMemo(
    () =>
      Array.from({ length: intervals + 1 }, (_, i) => {
        const t = min + ((max - min) * i) / intervals;
        return [t, item.evaluate(t)];
      }),
    [item, min, max, intervals],
  );
  const values = points.map((p) => p[1]);
  const high = Math.max(...values),
    low = Math.min(...values);
  const y = (n: number) => (100 * (high - n)) / (high - low);
  const percent = ((x - min) / (max - min)) * 100;
  const value = item.evaluate(x);
  const path = values
    .map((n, i) => (i * 800) / intervals + "," + y(n))
    .join(" ");
  const csv = [
    ["x (" + item.inputUnit + ")", "y (" + item.unit + ")"],
    ...points,
  ]
    .map((row) => row.join(","))
    .join("\r\n");
  return (
    <div className="xp-board">
      <section
        className="xp-scope"
        style={{ "--trace": chapter[4] } as React.CSSProperties}
      >
        <header>
          <span>
            {chapter[lang]}　/　{two(all.indexOf(item) + 1)}
          </span>
          <a
            download={item.id + ".csv"}
            href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
          >
            <Download size={15} />
            CSV
          </a>
        </header>
        <h2>{item.title[lang]}</h2>
        <output>
          {f(value)} <small>{item.unit}</small>
        </output>
        <div className="xp-graph">
          <div>
            {[high, (high + low) / 2, low].map((n) => (
              <span key={n}>{f(n)}</span>
            ))}
          </div>
          <div className="xp-lines">
            <svg
              viewBox="0 0 800 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon
                points={"0,100 " + path + " 800,100"}
                fill="currentColor"
                opacity=".08"
              />
              <motion.polyline
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.48 }}
                points={path}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <i style={{ left: percent + "%" }}>
              <b style={{ top: y(value) + "%" }} />
            </i>
            <input
              aria-label={item.input[lang]}
              aria-valuetext={f(x) + " " + item.inputUnit}
              type="range"
              min={min}
              max={max}
              step={item.id === "stack" ? 1 : "any"}
              value={x}
              onChange={(ev) => set(Number(ev.target.value))}
            />
          </div>
          <div>
            {[min, (min + max) / 2, max].map((n) => (
              <span key={n}>{f(n)}</span>
            ))}
          </div>
        </div>
        <div className="xp-control">
          <button
            aria-label={en ? "Reset" : "Obnovit"}
            onClick={() => set(initial)}
          >
            <RotateCcw size={17} />
          </button>
          <label>
            <span>
              {item.input[lang]}{" "}
              <strong>
                {f(x)} {item.inputUnit}
              </strong>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={item.id === "stack" ? 1 : "any"}
              value={x}
              onChange={(ev) => set(+ev.target.value)}
            />
          </label>
        </div>
      </section>
      <div className="xp-switch">
        <button onClick={() => stepModel(-1)}>
          ← {en ? "Previous" : "Předchozí"}
        </button>
        <span>
          {two(all.indexOf(item) + 1)} / {all.length}
        </span>
        <button onClick={() => stepModel(1)}>{en ? "Next" : "Další"} →</button>
      </div>
      <div className="xp-notes">
        <code>{item.formula}</code>
        <p>{item.note[lang]}</p>
        <Link to={chapter[3]}>
          {en ? "Explore further" : "Prozkoumat dál"} <ArrowUpRight size={17} />
        </Link>
      </div>
    </div>
  );
}

export default function Experiments() {
  const lang = useI18n((s) => (s.language === "en" ? 1 : 0)),
    en = lang === 1;
  const [params, update] = useSearchParams();
  const item = all.find((i) => i.id === params.get("id")) ?? all[0];
  const index = series.findIndex((group) => group.includes(item));
  const [query, search] = useState("");
  const q = fold(query);
  const list = q
    ? all.filter((row) => fold(row.title.join(" ")).includes(q))
    : series[index];
  function select(next: Experiment) {
    update({ id: next.id }, { replace: true, preventScrollReset: true });
    if (matchMedia("(max-width: 860px)").matches)
      document.querySelector(".xp-board")?.scrollIntoView({ block: "start" });
  }
  return (
    <article className="xp">
      <header>
        <h1>{en ? "Experiment atlas" : "Atlas experimentů"}</h1>
        <span>
          {all.length} {en ? "models" : "modelů"}　/　{chapters.length}{" "}
          {en ? "chapters" : "kapitol"}
        </span>
      </header>
      <nav aria-label={en ? "Chapters" : "Kapitoly"}>
        {chapters.map((c, i) => (
          <button
            key={c[1]}
            aria-pressed={i === index}
            onClick={() => {
              search("");
              select(series[i][0]);
            }}
          >
            <img src={"/" + c[2] + ".webp"} alt="" />
            {c[lang]}
          </button>
        ))}
      </nav>
      <div className="xp-layout">
        <Bench
          key={item.id}
          item={item}
          lang={lang}
          chapter={chapters[index]}
          stepModel={(direction) => {
            search("");
            select(
              all[(all.indexOf(item) + direction + all.length) % all.length],
            );
          }}
        />
        <aside>
          <label>
            <Search size={18} />
            <input
              type="search"
              placeholder={
                en ? "Search all models" : "Hledat ve všech modelech"
              }
              aria-label={en ? "Search all models" : "Hledat ve všech modelech"}
              value={query}
              onChange={(ev) => search(ev.target.value)}
            />
          </label>
          {list.map((row) => (
            <button
              key={row.id}
              aria-pressed={row === item}
              onClick={() => select(row)}
            >
              <span>{two(all.indexOf(row) + 1)}</span>
              {row.title[lang]}
              {row === item && <ChevronRight size={16} />}
            </button>
          ))}
          {!list.length && (
            <p role="status">{en ? "No matches" : "Žádné výsledky"}</p>
          )}
        </aside>
      </div>
    </article>
  );
}
