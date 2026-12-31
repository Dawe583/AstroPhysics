import { ExampleDial } from "@/components/ExampleDial";
import { Scene } from "@/components/space/Scene";
import { useState } from "react";
import { ReportPicker } from "@/components/ReportReader";
import { series } from "@/lib/experiments";
import { topicInfo } from "@/lib/learn/topics";
import { Link, useSearchParams } from "react-router-dom";
import {
  Library,
  Sigma,
  Book,
  Telescope,
  NotebookPen,
  GraduationCap,
  Search,
  Orbit,
} from "lucide-react";
import { useDashboard } from "@/store";
import { QUIZ_CARDS } from "@/lib/learn/quizbank";
import { GLOSSARY_TERMS } from "@/lib/learn/glossary";
import { MathText } from "@/components/ui/MathText";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";

const categories = [
  ["Vše", "All", Library],
  ["Vzorce", "Equations", Sigma],
  ["Příklady", "Examples", Orbit],
  ["Pojmy", "Terms", Telescope],
  ["Studium", "Study", GraduationCap],
  ["Zdroje", "Sources", Book],
  ["Poznámky", "Notes", NotebookPen],
] as const;
const experiments = series.flat();
const byId = new Map(experiments.map((item) => [item.id, item]));
type Entry = {
  id?: string;
  group: number;
  title: string;
  text: string;
  tex?: string;
  url?: string;
  topic?: string;
  example?: string;
  relation?: string;
};
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function point(a: number) {
  return [6 + a * 18, 76 - (a ** 1.5 * 72) / 64];
}

function KeplerDemo({ en }: { en: boolean }) {
  const [radius, setRadius] = useState(4);
  const [x, y] = point(radius);
  return (
    <section className="orbit-film">
      <video
        controls
        playsInline
        muted
        preload="none"
        poster="/cosmos/orbits.webp"
        src="/cosmos/orbits.mp4"
        aria-label={en ? "Four circular orbits" : "Čtyři kruhové dráhy"}
      />
      <div>
        <h2>{en ? "Kepler’s third law" : "Třetí Keplerův zákon"}</h2>
        <p>
          {en
            ? "Four orbits around one star. Adjust the semi-major axis below for a solar-mass star."
            : "Čtyři dráhy kolem jedné hvězdy. Změň hlavní poloosu pro hvězdu o hmotnosti Slunce."}
        </p>
        <label>
          {en ? "Semi-major axis" : "Hlavní poloosa"} · {radius} AU
          <input
            type="range"
            min="1"
            max="16"
            step=".5"
            value={radius}
            onChange={(e) => setRadius(e.target.valueAsNumber)}
          />
        </label>
        <svg viewBox="0 0 300 82" aria-hidden="true" className="period-plot">
          <path
            d="M6 4V76H294 M6 40H294 M150 4V76"
            fill="none"
            stroke="var(--edge)"
            strokeDasharray="2 4"
          />
          <polyline
            fill="none"
            stroke="var(--trace)"
            strokeWidth="2"
            points={Array.from({ length: 65 }, (_, i) => point(i / 4)).join(
              " ",
            )}
          />
          <path d={`M6 ${y} H${x} V76`} stroke="var(--nm-accent)" fill="none" />
          <circle cx={x} cy={y} r="4" fill="var(--nm-accent)" />
        </svg>
        <output>
          T ≈{" "}
          {Math.pow(radius, 1.5).toLocaleString(en ? "en" : "cs", {
            maximumFractionDigits: 2,
          })}{" "}
          {en ? "yr" : "r."}
        </output>
      </div>
    </section>
  );
}

export default function MaterialsPage() {
  const en = useI18n((s) => s.language === "en");
  const [query, search] = useState("");
  const [params, update] = useSearchParams();
  const group = categories[Number(params.get("group"))]
    ? Number(params.get("group"))
    : 0;
  const topic = params.get("topic") ?? "";
  function select(index: number, subject = "") {
    update(
      { group: String(index), ...(subject ? { topic: subject } : {}) },
      { replace: true },
    );
  }
  const [saved, store] = useState<string[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem("formula-list") ?? "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  });
  const [temporary, warn] = useState(false);
  const [only, filter] = useState(false);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((key) => key !== id)
      : [...saved, id];
    store(next);
    try {
      localStorage.setItem("formula-list", JSON.stringify(next));
      warn(false);
    } catch {
      warn(true);
    }
  }
  const lang = en ? 1 : 0;

  const resources = useDashboard((s) => s.resources);
  const library = useDashboard((s) => s.library);
  const weeks = useDashboard((s) => s.weeks);
  const notes = useDashboard((s) => s.notes);
  const examples: Entry[] = experiments.map((x) => {
    const value = (n: number) =>
      n.toLocaleString(en ? "en" : "cs", { maximumSignificantDigits: 5 });
    return {
      group: 2,
      title: x.title[lang],
      example: x.id,
      relation: x.formula,
      text:
        x.input[lang] +
        " · " +
        value(x.range[1]) +
        " " +
        x.inputUnit +
        " → " +
        value(x.evaluate(x.range[1])) +
        " " +
        x.unit +
        ". " +
        x.note[lang],
    };
  });
  const items: Entry[] = [
    ...QUIZ_CARDS.filter((c) => c.kind !== "definition").map((c) => ({
      id: c.id,
      group: c.kind === "concept" ? 3 : 1,
      title: c.front.replace(/^Uveď vztah: |\.$/g, ""),
      text: c.back,
      tex: c.equation,
      topic: c.topic,
    })),
    {
      group: 2,
      title: en ? "Distance from parallax" : "Vzdálenost z paralaxy",
      tex: "d = 1 / 0.05 = 20 \\, \\mathrm{pc}",
      text: en
        ? "Convert 50 mas to 0.05 arcseconds, then take the reciprocal."
        : "Převeď 50 mas na 0,05 úhlové sekundy. Převrácená hodnota udává vzdálenost v parsecích.",
    },
    {
      group: 2,
      title: en ? "Orbital period" : "Oběžná doba",
      tex: "T=\\sqrt{4^3}=8",
      text: en
        ? "At 4 AU around a solar mass, a small body takes 8 years to orbit."
        : "Malé těleso s hlavní poloosou 4 AU oběhne hvězdu o hmotnosti Slunce za 8 let.",
    },
    ...examples,
    ...weeks.map((w) => ({
      group: 4,
      title: w.number + " · " + w.title,
      text: w.topic + " — " + w.goal,
      url: "/studies",
    })),
    ...resources.map((r) => ({
      group: 5,
      title: r.title,
      text: r.note || r.kind,
      url: r.url,
    })),
    ...library.map((r) => ({
      group: 5,
      title: r.title,
      text: [r.authors, r.year, r.note].filter(Boolean).join(" · "),
      url: r.url,
    })),
    ...notes.map((n) => ({ group: 6, title: n.title, text: n.content })),
    ...GLOSSARY_TERMS.map((t) => ({
      group: 3,
      title: en ? t.termEN : t.termCS,
      text: en ? t.definitionEN : t.definitionCS,
    })),
  ];
  const q = normalize(query.trim());
  const formulas = items.filter((i) => i.group === 1);
  const subjects = Array.from(new Set(formulas.map((i) => i.topic!)));
  const results = items.filter(
    (i) =>
      (group !== 1 || !only || saved.includes(i.id ?? "")) &&
      (!group || i.group === group) &&
      (group !== 1 || !topic || i.topic === topic) &&
      (!q ||
        normalize(
          [i.title, i.text, i.tex, i.topic, i.relation].join(" "),
        ).includes(q)),
  );
  const [limit, setLimit] = useState(24);
  const label = en ? "Search materials" : "Hledat v materiálech";
  return (
    <div className="archive-room">
      <div className="space-archive-head">
        <h1>{en ? "Materials" : "Materiály"}</h1>
        <Scene />
      </div>
      <nav className="reference-tools">
        <Link to="/workspace">{en?"Equation calculator":"Kalkulačka vzorců"} ↗</Link>
        <Link to="/universe">Universe Explorer ↗</Link>
        <Link to="/archive">{en ? "My reports" : "Moje reporty"} ↗</Link>
        <ReportPicker />
        <Link to="/learn">{en ? "Flashcards" : "Opakování"} ↗</Link>
      </nav>
      {group === 0 && <KeplerDemo en={en} />}
      <label className="archive-search">
        <Search size={20} />
        <input
          aria-label={label}
          placeholder={label}
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="archive-filters">
        {categories.map(([cs, english, Icon], i) => (
          <button
            key={cs}
            aria-pressed={i === group}
            onClick={() => {
              setLimit(24);
              select(i);
            }}
          >
            <Icon size={17} />
            {en ? english : cs}{" "}
            {i === 1 ? formulas.length : i === 2 ? examples.length + 2 : null}
          </button>
        ))}
      </div>
      {group === 1 && (
        <div className="reference-tools">
          <button aria-pressed={only} onClick={() => filter(!only)}>
            {en ? "Saved" : "Moje vzorce"} · {saved.length}
          </button>
          {temporary && (
            <small>{en ? "Session only" : "Pouze do obnovení stránky"}</small>
          )}
          <select
            aria-label={en ? "Topic" : "Téma"}
            value={topic}
            onChange={(e) => {
              setLimit(24);
              select(1, e.target.value);
            }}
          >
            <option value="">{en ? "All topics" : "Všechna témata"}</option>
            {subjects.map((name) => (
              <option key={name} value={name}>
                {en ? (topicInfo[name]?.en ?? name) : name} ·{" "}
                {formulas.filter((f) => f.topic === name).length}
              </option>
            ))}
          </select>
          <Link
            to={
              topicInfo[topic]
                ? "/learn?topic=" + topicInfo[topic].id
                : "/learn"
            }
          >
            {en ? "Practice" : "Procvičit"} →
          </Link>
        </div>
      )}
      <p role="status">
        {en ? "Results" : "Výsledků"} · {results.length}
      </p>
      {!results.length && (
        <button
          className="nm-btn"
          onClick={() => {
            search("");
            select(0);
          }}
        >
          {en ? "Clear filters" : "Zrušit filtry"}
        </button>
      )}
      <div className="material-shelf">
        {results
          .slice(0, limit)
          .map(
            (
              { id, title, text, tex, url, group, topic, example, relation },
              i,
            ) => {
              const [cs, english, Icon] = categories[group];
              return (
                <article key={id ?? example ?? group + title + i}>
                  <small>
                    <Icon size={16} />{" "}
                    {group === 1 && topic
                      ? en
                        ? (topicInfo[topic]?.en ?? topic)
                        : topic
                      : en
                        ? english
                        : cs}
                  </small>
                  {group === 1 && id && (
                    <button
                      className="formula-pin"
                      aria-pressed={saved.includes(id)}
                      onClick={() => toggle(id)}
                    >
                      {saved.includes(id)
                        ? en
                          ? "★ Saved"
                          : "★ Uloženo"
                        : en
                          ? "☆ Save"
                          : "☆ Uložit"}
                    </button>
                  )}
                  <h2>{title}</h2>
                  {tex && <MathFormula tex={tex} label={title} display />}
                  {relation && <code>{relation}</code>}
                  <div>{group === 6 ? text : <MathText text={text} />}</div>
                  {example && <ExampleDial item={byId.get(example)!} en={en} />}
                  {example && (
                    <Link to={"/experiments?id=" + example}>
                      {en ? "Change values" : "Změnit hodnoty"} →
                    </Link>
                  )}
                  {group === 1 && topic && topicInfo[topic] && (
                    <Link to={"/learn?topic=" + topicInfo[topic].id}>
                      {en ? "Practice topic" : "Procvičit téma"} →
                    </Link>
                  )}
                  {url === "/studies" ? (
                    <Link to={url}>
                      {en ? "Study plan" : "Studijní plán"} →
                    </Link>
                  ) : (
                    url &&
                    /^https?:\/\//i.test(url) && (
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {en ? "Open source" : "Otevřít zdroj"} ↗
                      </a>
                    )
                  )}
                </article>
              );
            },
          )}
      </div>
      {results.length > limit && (
        <button className="nm-btn" onClick={() => setLimit(limit + 24)}>
          {en ? "Show more" : "Zobrazit další"} · {results.length - limit}
        </button>
      )}
    </div>
  );
}
