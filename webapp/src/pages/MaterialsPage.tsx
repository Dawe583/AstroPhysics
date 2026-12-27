import { Scene } from "@/components/space/Scene";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Library, Sigma, Book, Telescope, NotebookPen, GraduationCap, Search, Orbit } from "lucide-react";
import { useDashboard } from "@/store";
import { QUIZ_CARDS } from "@/lib/learn/quizbank";
import { GLOSSARY_TERMS } from "@/lib/learn/glossary";
import { MathText } from "@/components/ui/MathText";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";

const categories = [
  ["Vše", "All", Library], ["Vzorce", "Equations", Sigma], ["Příklady", "Examples", Orbit],
  ["Pojmy", "Terms", Telescope], ["Studium", "Study", GraduationCap],
  ["Zdroje", "Sources", Book], ["Poznámky", "Notes", NotebookPen],
] as const;
type Entry = { group: number; title: string; text: string; tex?: string; url?: string };
const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function point(a: number) {
  return [6 + a * 18, 76 - a ** 1.5 * 72 / 64];
}

function KeplerDemo({en}: {en: boolean}) {
  const [radius, setRadius] = useState(4);
  const [x,y] = point(radius);
  return (
    <section className="orbit-film">
      <video controls playsInline muted preload="none" poster="/cosmos/orbits.webp" src="/cosmos/orbits.mp4" aria-label={en ? "Four circular orbits" : "Čtyři kruhové dráhy"} />
      <div>
        <h2>{en ? "Kepler’s third law" : "Třetí Keplerův zákon"}</h2>
        <p>{en ? "Four orbits around one star. Adjust the semi-major axis below for a solar-mass star." : "Čtyři dráhy kolem jedné hvězdy. Změň hlavní poloosu pro hvězdu o hmotnosti Slunce."}</p>
        <label>{en ? "Semi-major axis" : "Hlavní poloosa"} · {radius} AU
          <input type="range" min="1" max="16" step=".5" value={radius} onChange={e => setRadius(e.target.valueAsNumber)} />
        </label>
        <svg viewBox="0 0 300 82" aria-hidden="true" className="period-plot">
          <path d="M6 4V76H294 M6 40H294 M150 4V76" fill="none" stroke="var(--edge)" strokeDasharray="2 4" />
          <polyline fill="none" stroke="var(--trace)" strokeWidth="2"
            points={Array.from({length:65},(_,i)=>point(i/4)).join(" ")} />
          <path d={`M6 ${y} H${x} V76`} stroke="var(--nm-accent)" fill="none" />
          <circle cx={x} cy={y} r="4" fill="var(--nm-accent)" />
        </svg>
        <output>T ≈ {Math.pow(radius,1.5).toLocaleString(en ? "en" : "cs",{maximumFractionDigits:2})} {en ? "yr" : "r."}</output>
      </div>
    </section>
  );
}

export default function MaterialsPage() {
  const en = useI18n(s => s.language === "en");
  const [query, search] = useState("");
  const [group, select] = useState(0);

  const resources = useDashboard(s => s.resources);
  const library = useDashboard(s => s.library);
  const weeks = useDashboard(s => s.weeks);
  const notes = useDashboard(s => s.notes);
  const items: Entry[] = [
    ...QUIZ_CARDS.filter(c => c.kind !== "definition").map(c => ({
      group: c.kind === "concept" ? 3 : 1, title: c.front.replace(/^Uveď vztah: |\.$/g, ""), text: c.back, tex: c.equation,
    })),
    { group: 2, title: en ? "Distance from parallax" : "Vzdálenost z paralaxy", tex: "d = 1 / 0.05 = 20 \\, \\mathrm{pc}", text: en ? "Convert 50 mas to 0.05 arcseconds, then take the reciprocal." : "Převeď 50 mas na 0,05 úhlové sekundy. Převrácená hodnota udává vzdálenost v parsecích." },
    { group: 2, title: en ? "Orbital period" : "Oběžná doba", tex: "T=\\sqrt{4^3}=8", text: en ? "At 4 AU around a solar mass, a small body takes 8 years to orbit." : "Malé těleso s hlavní poloosou 4 AU oběhne hvězdu o hmotnosti Slunce za 8 let." },
    ...weeks.map(w => ({ group: 4, title: w.number + " · " + w.title, text: w.topic + " — " + w.goal, url: "/studies" })),
    ...resources.map(r => ({ group: 5, title: r.title, text: r.note || r.kind, url: r.url })),
    ...library.map(r => ({ group: 5, title: r.title, text: [r.authors, r.year, r.note].filter(Boolean).join(" · "), url: r.url })),
    ...notes.map(n => ({ group: 6, title: n.title, text: n.content })),
    ...GLOSSARY_TERMS.map(t => ({ group: 3, title: en ? t.termEN : t.termCS, text: en ? t.definitionEN : t.definitionCS })),
  ];
  const q = normalize(query.trim());
  const results = items.filter(i => (!group || i.group === group) && (!q || normalize([i.title,i.text,i.tex].join(" ")).includes(q)));
  const label = en ? "Search materials" : "Hledat v materiálech";
  return <div className="archive-room">
    <div className="space-archive-head"><h1>{en ? "Materials" : "Materiály"}</h1><Scene /></div>
    <KeplerDemo en={en} />
    <label className="archive-search"><Search size={20}/><input aria-label={label} placeholder={label} type="search" value={query} onChange={e=>search(e.target.value)} /></label>
    <div className="archive-filters">{categories.map(([cs,english,Icon],i)=>
      <button key={cs} aria-pressed={i===group} onClick={()=>select(i)}><Icon size={17}/>{en ? english : cs}</button>)}</div>
    <p role="status">{en ? "Results" : "Výsledků"} · {results.length}</p>
    {!results.length && <button className="nm-btn" onClick={()=>{search("");select(0)}}>{en ? "Clear filters" : "Zrušit filtry"}</button>}
    <div className="material-shelf">{results.map(({title,text,tex,url,group},i)=>{
      const [cs,english,Icon] = categories[group];
      return <article key={group+title+i}>
        <small><Icon size={16}/> {en ? english : cs}</small>
        <h2>{title}</h2>
        {tex && <MathFormula tex={tex} display />}
        <div>{group===6 ? text : <MathText text={text}/>}</div>
        {url === "/studies" ? <Link to={url}>{en ? "Study plan" : "Studijní plán"} →</Link> :
          url && /^https?:\/\//i.test(url) && <a href={url} target="_blank" rel="noopener noreferrer">{en ? "Open source" : "Otevřít zdroj"} ↗</a>}
      </article>;
    })}</div>
  </div>;
}
