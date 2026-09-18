import {memo, useState} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fade200 } from "@/lib/motion";
import {
  NotePencilIcon,
  MagnifyingGlass,
  FloppyDisk,
  Pencil,
  Trash,
  Bookmark,
  BookIcon,
  GraduationCapIcon,
  Database,
  Lightning,
  Globe,
  ArrowSquareOut,
  Sparkle,
  Calendar,
  Crosshair,
} from "@/lib/icons";
import NotesTools from "@/components/research/NotesTools";
import DiaryPanel from "@/components/research/DiaryPanel";
import LibraryPanel from "@/components/research/LibraryPanel";
import ExternalsPanel from "@/components/research/ExternalsPanel";
import ObsLogPanel from "@/components/research/ObsLogPanel";
import { JournalExportPanel } from "@/components/surge/JournalExportPanel";
import type { Icon } from "@/lib/icons";
import { useDashboard } from "@/store";
import {
  NeuCard,
  NeuButton,
  NeuBadge,
  NeuInput,
  SectionHeader,
  EmptyState,
} from "@/components/ui";
import type { Note, Resource } from "@/lib/types";
import { format, parseISO } from "date-fns";
import { cs } from "date-fns/locale";

type SortMode = "recent" | "alpha" | "pinned";

const sortOptions: { value: SortMode; label: string }[] = [
  { value: "recent", label: "Nejnovější" },
  { value: "alpha", label: "Abecedně" },
  { value: "pinned", label: "Připnuté první" },
];

const resourceIcons: Record<Resource["kind"], Icon> = {
  paper: NotePencilIcon,
  book: BookIcon,
  course: GraduationCapIcon,
  dataset: Database,
  tool: Lightning,
  link: Globe,
};

type Tab = "poznamky" | "denik" | "knihovna" | "zdroje" | "pozorovani" | "export";

const tabs: { value: Tab; label: string; icon: Icon }[] = [
  { value: "poznamky", label: "Poznámky", icon: NotePencilIcon },
  { value: "denik", label: "Deník", icon: Calendar },
  { value: "knihovna", label: "Knihovna", icon: BookIcon },
  { value: "zdroje", label: "Externí zdroje", icon: Globe },
  { value: "pozorovani", label: "Pozorování", icon: Crosshair },
  { value: "export", label: "Export deníku", icon: FloppyDisk },
];

const resourceLabels: Record<Resource["kind"], string> = {
  paper: "Publikace",
  book: "Kniha",
  course: "Kurz",
  dataset: "Dataset",
  tool: "Nástroj",
  link: "Odkaz",
};

function ResearchPage() {
  const notes = useDashboard((s) => s.notes);
  const resources = useDashboard((s) => s.resources);
  const addNote = useDashboard((s) => s.addNote);
  const updateNote = useDashboard((s) => s.updateNote);
  const deleteNote = useDashboard((s) => s.deleteNote);
  const togglePin = useDashboard((s) => s.togglePin);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingContent, setEditingContent] = useState("");
  const [tab, setTab] = useState<Tab>("poznamky");
  const [tagFilter, setTagFilter] = useState("");

  const filtered = notes.filter((n) => {
    if (tagFilter && !n.tags.includes(tagFilter)) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortMode === "alpha") return a.title.localeCompare(b.title, "cs");
    if (sortMode === "pinned") {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.date.localeCompare(a.date);
    }
    return b.date.localeCompare(a.date);
  });

  const handleSave = () => {
    if (!title.trim()) return alert("Vyplň název poznámky");
    addNote({
      id: crypto.randomUUID(),
      title: title.trim(),
      content: content.trim(),
      date: new Date().toISOString(),
      tags: tagsInput.split(",").map((t) => t.trim()).filter(Boolean),
      pinned: false,
    });
    setTitle("");
    setContent("");
    setTagsInput("");
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setEditingTitle(note.title);
    setEditingContent(note.content);
  };

  return (
    <div className="min-w-0">
      <SectionHeader
        eyebrow="LABORATOŘ POZNÁMEK"
        title="Výzkum"
        sub="Poznámky, myšlenky a zdroje na jednom místě"
        icon={NotePencilIcon}
      />

      <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Výzkumné prostředí">
        {tabs.map((tb) => (
          <button
            key={tb.value}
            type="button"
            role="tab"
            aria-selected={tab === tb.value}
            onClick={() => setTab(tb.value)}
            className={`nm-btn rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 ${
              tab === tb.value ? "pressed text-teal-700" : ""
            }`}
          >
            <tb.icon size={14} weight="light" />
            {tb.label}
          </button>
        ))}
      </div>

      {tab === "denik" && <DiaryPanel />}
      {tab === "knihovna" && <LibraryPanel />}
      {tab === "zdroje" && <ExternalsPanel />}
      {tab === "pozorovani" && <ObsLogPanel />}
      {tab === "export" && <JournalExportPanel />}

      {tab === "poznamky" && (
      <>
      <NotesTools tagFilter={tagFilter} onTagFilter={setTagFilter} />
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="flex flex-col gap-3">
          <NeuInput placeholder="Název poznámky" value={title} onChange={setTitle} />
          <textarea
            className="nm-input p-4 w-full resize-none"
            rows={3}
            placeholder="Obsah poznámky..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <NeuInput
            placeholder="tagy, oddělené čárkou"
            value={tagsInput}
            onChange={setTagsInput}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--nm-muted)]">
              Tip: poznámky se ukládají lokálně
            </span>
            <NeuButton variant="primary" icon={FloppyDisk} onClick={handleSave}>
              Uložit poznámku
            </NeuButton>
          </div>
        </div>
      </NeuCard>

      <div className="research-sort mb-6 flex flex-wrap gap-3">
        <NeuInput
          icon={MagnifyingGlass}
          placeholder="Hledat v poznámkách..."
          value={query}
          onChange={setQuery}
          className="w-full sm:w-64"
        />
        <div className="research-sort flex gap-2">
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSortMode(opt.value)}
              className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${
                sortMode === opt.value ? "pressed text-teal-700" : ""
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <EmptyState icon={NotePencilIcon} text="Žádné poznámky nenalezeny" />
      ) : (
        <div className="content-grid grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {sorted.map((note) => {
              const isEditing = editingId === note.id;
              return (
                <motion.div
                  key={note.id}
                  layout
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={fade200}
                >
                  <NeuCard variant="raised" className="group relative flex flex-col gap-2 p-5">
                    <div className="flex flex-wrap items-center gap-1">
                      {note.pinned ? (
                        <Bookmark size={16} className="text-teal-600" weight="fill" />
                      ) : (
                        <Bookmark size={16} className="text-[var(--nm-muted)]" weight="light" />
                      )}
                      <div className="ml-auto flex flex-wrap justify-end gap-1">
                        <button
                          type="button"
                          title="Připnout/Odepnout"
                          onClick={() => togglePin(note.id)}
                          className="nm-btn rounded-lg p-1.5"
                        >
                          {note.pinned ? <Bookmark size={14} weight="fill" /> : <Bookmark size={14} weight="light" />}
                        </button>
                        <button
                          type="button"
                          aria-label={`Upravit poznámku ${note.title}`}
                          onClick={() => startEdit(note)}
                          className="nm-btn rounded-lg p-1.5"
                        >
                          <Pencil size={13} weight="light" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Smazat poznámku ${note.title}`}
                          onClick={() => {
                            if (window.confirm("Smazat poznámku?")) deleteNote(note.id);
                          }}
                          className="nm-btn rounded-lg p-1.5"
                        >
                          <Trash size={13} weight="light" />
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="flex flex-col gap-2">
                        <NeuInput
                          value={editingTitle}
                          onChange={setEditingTitle}
                          placeholder="Název poznámky"
                        />
                        <textarea
                          className="nm-input p-4 w-full resize-none"
                          rows={3}
                          value={editingContent}
                          onChange={(e) => setEditingContent(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <NeuButton
                            size="sm"
                            variant="primary"
                            icon={FloppyDisk}
                            onClick={() => {
                              updateNote(note.id, {
                                title: editingTitle,
                                content: editingContent,
                              });
                              setEditingId(null);
                            }}
                          >
                            Uložit
                          </NeuButton>
                          <NeuButton size="sm" onClick={() => setEditingId(null)}>
                            Zrušit
                          </NeuButton>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className="text-base font-semibold">{note.title}</h3>
                        <p className="text-sm text-[var(--nm-muted)] line-clamp-4">
                          {note.content}
                        </p>
                        <p className="text-[10px] text-[var(--nm-muted)]">
                          {format(parseISO(note.date), "d. MMMM yyyy", { locale: cs })}
                        </p>
                        {note.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {note.tags.map((tag) => (
                              <span
                                key={tag}
                                className="nm-pill px-2.5 py-0.5 text-[10px]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </>
                    )}

                  </NeuCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <NeuCard variant="raised-lg" className="mt-8 p-6">
        <div className="flex items-center gap-2 mb-1">
          <Sparkle size={16} className="text-teal-600" weight="fill" />
          <h3 className="font-semibold">Odkazovaná literatura a zdroje</h3>
        </div>
        <p className="text-xs text-[var(--nm-muted)] mb-4">
          Rychlý přístup ke klíčovým publikacím a datasetům
        </p>
        <div data-local-scroll className="flex gap-4 overflow-x-auto pb-2">
          {resources.map((resource) => {
            const Icon = resourceIcons[resource.kind];
            return (
              <div
                key={resource.id}
                className="nm-raised-sm rounded-2xl p-4 min-w-[180px] flex flex-col gap-2"
              >
                <div className="flex items-start">
                  <div className="nm-raised-sm w-11 h-11 rounded-xl flex items-center justify-center">
                    <Icon size={18} className="text-teal-600" weight="light" />
                  </div>
                  <NeuBadge tone="indigo" className="ml-auto">
                    {resourceLabels[resource.kind]}
                  </NeuBadge>
                </div>
                <p className="text-sm font-semibold">{resource.title}</p>
                {resource.url ? (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="control-target inline-flex items-center gap-1 text-[11px] text-teal-600 hover:underline"
                  >
                    <ArrowSquareOut size={11} weight="light" />
                    Otevřít
                  </a>
                ) : (
                  <span className="text-[10px] text-[var(--nm-muted)]">Bez odkazu</span>
                )}
              </div>
            );
          })}
        </div>
      </NeuCard>
      </>
      )}
    </div>
  );
}

export default memo(ResearchPage);
