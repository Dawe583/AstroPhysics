import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuButton, NeuInput } from "@/components/ui";
import { bibKey, exportBibtex, downloadTextFile, printPage } from "@/lib/surge";
import type { BibEntry } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

function JournalExportPanelInner() {
  const { t } = useI18n();
  const [title, setTitle] = useState("Kinematika trpasličí galaxie");
  const [authors, setAuthors] = useState("Novák, Jan");
  const [year, setYear] = useState("2026");
  const [journal, setJournal] = useState("A&A");
  const [list, setList] = useState<BibEntry[]>([
    { key: "sagan1980", title: "Cosmos", authors: "Sagan, Carl", year: 1980, journal: "Random House" },
  ]);
  const bib = useMemo(() => exportBibtex(list), [list]);
  const add = () => {
    const y = Number(year) || new Date().getFullYear();
    setList((l) => [...l, { key: bibKey(authors, y), title, authors, year: y, journal }]);
  };
  return (
    <NeuCard className="p-6 surge-print-area">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">JOURNAL EXPORT</p>
      <h2 className="mt-1 text-xl font-extrabold">Podklady pro článek</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <NeuInput label="Název" value={title} onChange={(v) => setTitle(v)} />
        <NeuInput label="Autoři" value={authors} onChange={(v) => setAuthors(v)} />
        <NeuInput label="Rok" value={year} onChange={(v) => setYear(v)} />
        <NeuInput label="Časopis" value={journal} onChange={(v) => setJournal(v)} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <NeuButton onClick={add}>Přidat záznam</NeuButton>
        <NeuButton onClick={() => downloadTextFile("reference.bib", bib, "text/plain")}>Stáhnout .bib ({list.length})</NeuButton>
        <NeuButton onClick={printPage}>Tisk / PDF</NeuButton>
        <NeuButton onClick={() => setList([])}>Vymazat</NeuButton>
      </div>
      {bib && <p className="mt-4 text-xs text-[var(--nm-muted)]">{t("Předvyplněný ukázkový záznam — před stažením .bib ho nahraď vlastními citacemi.")}</p>}
      <pre className="nm-inset mt-2 overflow-x-auto rounded-2xl p-4 text-xs mono">{bib || "Zatím žádné záznamy."}</pre>
      <style>{`@media print { body * { visibility: hidden; } .surge-print-area, .surge-print-area * { visibility: visible; } .surge-print-area { position: absolute; inset: 0; } }`}</style>
    </NeuCard>
  );

}

export const JournalExportPanel = memo(JournalExportPanelInner);
