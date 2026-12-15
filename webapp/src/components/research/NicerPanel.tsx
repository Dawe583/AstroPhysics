import { Link } from "react-router-dom";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { NeuButton } from "@/components/ui";
import RadiusComparison from "./RadiusComparison";
import PulseProfileGuide from "./PulseProfileGuide";
import "@/styles/nicer-reader.css";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";
import { nicerChapters, nicerCredit, nicerMarkdown } from "@/lib/research/nicer";
import { downloadTextFile } from "@/lib/research/noteFile";

export default function NicerPanel() {
  const language = useI18n(s => s.language);
  const cs = language === "cs";
  const chapters = nicerChapters(language);

  return (
    <section aria-labelledby="nicer-title" lang={language} className="nicer-reader">
      <div className="nicer-lead">
        <div className="nicer-abstract">
        <p className="atlas-kicker">NICER / PSR J0437−4715 · J0740+6620</p>
        <h2 id="nicer-title">
          {cs ? "Neutronové hvězdy: co určuje poloměr?" : "Neutron stars: what sets the radius?"}
        </h2>
        <p className="nicer-credit">{nicerCredit(language)}</p>
        <p className="nicer-intro">
          {cs
            ? "U stejného pulsaru se mediány poloměru ve společném hmotnostním okně liší i po ořezu o 2,72 km. Dokáže to vysvětlit numerika? Porovnejte analýzy v oddílech 02 a 03 s kontrolou výpočtu v oddílu 04."
            : "For one pulsar the median radii in a common mass window still differ by 2.72 km after clipping. Can numerics explain it? Compare the analyses in sections 02 and 03 with the solver check in section 04."}
        </p>
        <div className="nicer-actions">
          <NeuButton icon={AtlasIcon.install} size="sm" onClick={() => downloadTextFile("David-Sak_NICER_Methods_01_" + language + ".md", nicerMarkdown(language))}>
            {cs ? "Stáhnout .md s LaTeXem" : "Download .md with LaTeX"}
          </NeuButton>
          <Link className="atlas-action" to="/lab?tab=star">{cs ? "Do laboratoře" : "Open laboratory"} <AtlasIcon.arrow size={17} /></Link>
        </div>
        </div>
        <RadiusComparison />
      </div>
      <div className="nicer-contents">
        <h3>{cs ? "Metody a výsledky" : "Methods and results"}</h3>
        <span>{String(chapters.length).padStart(2, "0")} {cs ? "oddílů" : "sections"}</span>
      </div>
      {chapters.map((chapter, i) => (
          <details key={i} open={i === 0} className="nicer-chapter">
            <summary>
              <span className="nicer-chapter-index">{String(i + 1).padStart(2, "0")}</span>
              <span>{chapter.title}<small>{chapter.kind}</small></span>
            </summary>
            <div className="nicer-chapter-body">
              {i === 2 && <PulseProfileGuide language={language} />}
              <p className="max-w-prose">{chapter.body}</p>
              {chapter.equations.map(eq => <MathFormula key={eq} display tex={eq} />)}
              <div role="region" tabIndex={0} aria-label={chapter.title} className="ap-table-scroll">
                <table className="w-full text-right tabular-nums">
                  <caption className="sr-only">{chapter.title}</caption>
                  <thead>
                    <tr className="text-[var(--nm-muted)]">
                      {chapter.columns.map(label => <th key={label} scope="col" className="p-2 first:text-left">{label}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {chapter.rows.map(row => (
                      <tr key={row.join(":")} className="border-t border-[var(--nm-glass-border)]">
                        <th scope="row" className="p-2 text-left font-medium">{row[0]}</th>
                        {row.slice(1).map((value, j) => <td key={chapter.columns[j + 1]} className="p-2 font-mono">{value}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="nicer-limit">{chapter.limit}</p>
              {chapter.sources.length > 0 && (
                <ul className="nicer-sources">
                  {chapter.sources.map(([label, url]) => (
                    <li key={url}>
                      <a target="_blank" rel="noopener noreferrer" className="nicer-cite" href={url}>{label} ↗</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </details>
      ))}
    </section>
  );
}
