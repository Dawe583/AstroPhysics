import { memo, useRef } from "react";
import { useDashboard } from "@/store";
import { NeuButton, NeuInput } from "@/components/ui";
import { DownloadSimple, UploadSimple } from "@/lib/icons";
import { exportNotes, readFileAsText, markdownToNotes } from "@/lib/research/noteFile";
import { useI18n } from "@/lib/i18n";
import { localeTagFor } from "@/lib/utils";

function NotesToolsInner({ tagFilter, onTagFilter }: { tagFilter: string; onTagFilter: (v: string) => void }) {
  const { t, language } = useI18n();
  const notes = useDashboard((s) => s.notes);
  const addNote = useDashboard((s) => s.addNote);
  const fileRef = useRef<HTMLInputElement>(null);

  const allTags = [...new Set(notes.flatMap((n) => n.tags))].sort((a, b) => a.localeCompare(b, localeTagFor(language)));

  const handleImport = async (f: File | undefined) => {
    if (!f) return;
    try {
      const text = await readFileAsText(f);
      const parsed = markdownToNotes(text);
      parsed.forEach((p) =>
        addNote({ id: crypto.randomUUID(), title: p.title, content: p.content, date: p.date && !Number.isNaN(Date.parse(p.date)) ? p.date : new Date().toISOString(), tags: p.tags?.length ? p.tags : ["import"], pinned: false }),
      );
    } catch {
      alert(t("Import se nezdařil"));
    }
  };

  return (
    <div className="note-tools">
      <div className="notebook-files">
        <NeuButton size="sm" icon={DownloadSimple} onClick={() => exportNotes(`poznamky-${new Date().toISOString().slice(0, 10)}.md`, notes)}>
          {t("Exportovat poznámky .md ({count})", { count: String(notes.length) })}
        </NeuButton>
        <NeuButton size="sm" icon={UploadSimple} onClick={() => fileRef.current?.click()}>
          {t("Importovat poznámky .md")}
        </NeuButton>
        <input ref={fileRef} type="file" accept=".md,.markdown,.txt" className="hidden"
          onChange={(e) => { void handleImport(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <p className="notebook-tip">
        {language === "en" ? "The Markdown export includes all saved notes, even when filtered." : "Export do Markdownu zahrne všechny uložené poznámky bez ohledu na filtr."}
      </p>
      <div className="notebook-tag-search">
        <NeuInput label={t("Filtr poznámek podle tagu")} placeholder={t("Filtr dle tagu…")} ariaLabel={t("Filtr poznámek podle tagu")} value={tagFilter} onChange={onTagFilter} className="w-full min-w-0" />
      </div>
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Filtrovat poznámky podle tagu")}>
          <button type="button" onClick={() => onTagFilter("")} aria-pressed={tagFilter === ""}
            className="field-filter">
            {t("Vše")}
          </button>
          {allTags.map((t) => (
            <button key={t} type="button" onClick={() => onTagFilter(tagFilter === t ? "" : t)} aria-pressed={tagFilter === t}
              className="field-filter">
              #{t}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(NotesToolsInner);
