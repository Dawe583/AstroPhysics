import { NeuButton, NeuCard } from "@/components/ui";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";
import { nicerChapters, nicerCredit, nicerMarkdown } from "@/lib/research/nicer";
import { downloadTextFile } from "@/lib/research/noteFile";

export default function NicerPanel() {
  const language = useI18n(s => s.language);
  const cs = language === "cs";
  const chapters = nicerChapters(language);

  return (
    <section aria-labelledby="nicer-title" lang={language} className="space-y-4 pb-6">
      <NeuCard className="p-5 sm:p-7">
        <p className="font-mono text-xs tracking-wider text-[var(--nm-accent)]">NICER / PSR J0437−4715 · J0740+6620</p>
        <h2 id="nicer-title" className="mt-2 text-xl font-semibold sm:text-2xl">
          {cs ? "Neutronové hvězdy: co určuje poloměr?" : "Neutron stars: what sets the radius?"}
        </h2>
        <p className="mt-2 text-xs text-[var(--nm-muted)]">{nicerCredit(language)}</p>
        <p className="my-4 max-w-prose text-sm leading-relaxed">
          {cs
            ? "U stejného pulsaru se mediány poloměru ve společném hmotnostním okně liší i po ořezu o 2,72 km. Dokáže to vysvětlit numerika? Porovnejte analýzy v oddílech 02 a 03 s kontrolou výpočtu v oddílu 04."
            : "For one pulsar the median radii in a common mass window still differ by 2.72 km after clipping. Can numerics explain it? Compare the analyses in sections 02 and 03 with the solver check in section 04."}
        </p>
        <NeuButton onClick={() => downloadTextFile("David-Sak_NICER_Methods_01_" + language + ".md", nicerMarkdown(language))}>
          {cs ? "Stáhnout jeden soubor .md se vzorci LaTeX" : "Download one .md file with LaTeX equations"}
        </NeuButton>
      </NeuCard>
      {chapters.map((chapter, i) => (
        <NeuCard key={i} className="min-w-0 px-4 sm:px-6">
          <details open={i === 0}>
            <summary className="cursor-pointer py-4 text-sm font-semibold sm:text-base">
              <span className="ml-1 mr-3 font-mono text-xs text-[var(--nm-accent)]">{String(i + 1).padStart(2, "0")}</span>
              {chapter.title}
              <span className="mt-1 block text-xs font-normal text-[var(--nm-muted)]">{chapter.kind}</span>
            </summary>
            <div className="min-w-0 space-y-4 pb-5 text-sm leading-relaxed">
              <p className="max-w-prose">{chapter.body}</p>
              {chapter.equations.map(eq => <MathFormula key={eq} display tex={eq} />)}
              <div role="region" tabIndex={0} aria-label={chapter.title} className="overflow-x-auto rounded-nm-sm">
                <table className="w-full text-right text-xs tabular-nums sm:text-sm">
                  <caption className="sr-only">{chapter.title}</caption>
                  <thead>
                    <tr className="bg-[var(--nm-surface)] text-[var(--nm-accent)]">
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
              <p className="max-w-prose border-l-2 border-[var(--nm-accent)] pl-3">{chapter.limit}</p>
              {chapter.sources.length > 0 && (
                <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                  {chapter.sources.map(([label, url]) => (
                    <li key={url}>
                      <a target="_blank" rel="noopener noreferrer" className="inline-block py-1 underline underline-offset-4" href={url}>{label} ↗</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        </NeuCard>
      ))}
    </section>
  );
}
