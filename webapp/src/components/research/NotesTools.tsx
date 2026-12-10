import { memo } from "react";
import { useRef, useState } from "react";
import { useDashboard } from "@/store";
import { NeuButton, NeuInput } from "@/components/ui";
import MarkdownPreview from "./MarkdownPreview";
import { DownloadSimple, UploadSimple, Sparkle } from "@/lib/icons";
import { exportNotes, readFileAsText, markdownToNotes } from "@/lib/research/noteFile";

function NotesToolsInner({ tagFilter, onTagFilter }: { tagFilter: string; onTagFilter: (v: string) => void }) {
  const notes = useDashboard((s) => s.notes);
  const addNote = useDashboard((s) => s.addNote);
  const [showPreview, setShowPreview] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const allTags = [...new Set(notes.flatMap((n) => n.tags))].sort((a, b) => a.localeCompare(b, "cs"));

  const handleImport = async (f: File | undefined) => {
    if (!f) return;
    try {
      const text = await readFileAsText(f);
      const parsed = markdownToNotes(text);
      parsed.forEach((p) =>
        addNote({ id: crypto.randomUUID(), title: p.title, content: p.content, date: p.date && !Number.isNaN(Date.parse(p.date)) ? p.date : new Date().toISOString(), tags: p.tags?.length ? p.tags : ["import"], pinned: false }),
      );
    } catch {
      alert("Import se nezdařil");
    }
  };

  return (
    <div className="nm-raised-sm rounded-2xl p-4 mb-6 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <NeuButton size="sm" icon={DownloadSimple} onClick={() => exportNotes(`poznamky-${new Date().toISOString().slice(0, 10)}.md`, notes)}>
          Exportovat poznámky .md ({notes.length})
        </NeuButton>
        <NeuButton size="sm" icon={UploadSimple} onClick={() => fileRef.current?.click()}>
          Importovat poznámky .md
        </NeuButton>
        <input ref={fileRef} type="file" accept=".md,.markdown,.txt" className="hidden"
          onChange={(e) => { void handleImport(e.target.files?.[0]); e.target.value = ""; }} />
        <NeuButton size="sm" variant={showPreview ? "primary" : "default"} icon={Sparkle} aria-pressed={showPreview} onClick={() => setShowPreview((v) => !v)}>
          {showPreview ? "Skrýt náhled" : "Náhled Markdown"}
        </NeuButton>
        <NeuInput placeholder="Filtr dle tagu…" ariaLabel="Filtr poznámek podle tagu" value={tagFilter} onChange={onTagFilter} className="w-44 ml-auto" />
      </div>
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrovat poznámky podle tagu">
          <button type="button" onClick={() => onTagFilter("")} aria-pressed={tagFilter === ""}
            className={`nm-btn rounded-full px-3 py-1 text-[11px] font-semibold ${tagFilter === "" ? "pressed text-[var(--nm-accent)]" : ""}`}>
            Vše
          </button>
          {allTags.map((t) => (
            <button key={t} type="button" onClick={() => onTagFilter(tagFilter === t ? "" : t)} aria-pressed={tagFilter === t}
              className={`nm-btn rounded-full px-3 py-1 text-[11px] font-semibold ${tagFilter === t ? "pressed text-[var(--nm-accent)]" : ""}`}>
              #{t}
            </button>
          ))}
        </div>
      )}
      {showPreview && notes[0] && (
        <div>
          <p className="text-[11px] text-[var(--nm-muted)] mb-1">Náhled první poznámky ({notes[0].title}) — **tučně**, *kurzíva*, `kód`, $E=mc^2$:</p>
          <MarkdownPreview source={notes[0].content} />
        </div>
      )}
    </div>
  );

}

export default memo(NotesToolsInner);
