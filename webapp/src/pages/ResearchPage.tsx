import {Link} from "react-router-dom";
import { InstrumentTabs } from "@/components/ui/InstrumentTabs";
import { lazy, Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { NoteRecord } from "@/components/research/NoteRecord";
import { WritingField } from "@/components/research/WritingField";
import type { DiaryDraft } from "@/components/research/DiaryPanel";
import type { JournalExportDraft } from "@/components/surge/JournalExportPanel";
import "@/styles/notebook.css";
import {
  NotePencilIcon,
  MagnifyingGlass,
  FloppyDisk,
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
import type { Icon } from "@/lib/icons";
import { useDashboard } from "@/store";
import {
  NeuCard,
  NeuButton,
  NeuBadge,
  NeuInput,
  SectionHeader,
  EmptyState,
  Skeleton,
} from "@/components/ui";
import type { Note, Resource } from "@/lib/types";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

const NicerPanel = lazy(() => import("@/components/research/NicerPanel"));
const NotesTools = lazy(() => import("@/components/research/NotesTools"));
const DiaryPanel = lazy(() => import("@/components/research/DiaryPanel"));
const LibraryPanel = lazy(() => import("@/components/research/LibraryPanel"));
const CatalogPanel = lazy(() => import("@/components/research/CatalogPanel"));
const ExternalsPanel = lazy(() => import("@/components/research/ExternalsPanel"));
const ResearchRadarPanel = lazy(() => import("@/components/research/ResearchRadarPanel"));
const ObsLogPanel = lazy(() => import("@/components/research/ObsLogPanel"));
const JournalExportPanel = lazy(() =>
  import("@/components/surge/JournalExportPanel").then((m) => ({ default: m.JournalExportPanel })),
);
const ArchiveAuditHub = lazy(() =>
  import("@/components/research/ArchiveAuditHub").then((m) => ({ default: m.ArchiveAuditHub })),
);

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

type Tab = "nicer" | "poznamky" | "denik" | "knihovna" | "katalog" | "zdroje" | "radar" | "pozorovani" | "export" | "archiv";

const tabs: { value: Tab; label: string; icon: Icon }[] = [
  { value: "poznamky", label: "Poznámky", icon: NotePencilIcon },
  { value: "denik", label: "Deník", icon: Calendar },
  { value: "nicer", label: "NICER", icon: Database },
  { value: "archiv", label: "Archiv a audit", icon: Database },
  { value: "knihovna", label: "Knihovna", icon: BookIcon },
  { value: "katalog", label: "Katalog publikací", icon: MagnifyingGlass },
  { value: "zdroje", label: "Externí zdroje", icon: Globe },
  { value: "radar", label: "Research Radar", icon: Sparkle },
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

export default function ResearchPage() {
  const notes = useDashboard((s) => s.notes);
  const resources = useDashboard((s) => s.resources);
  const addNote = useDashboard((s) => s.addNote);
  const updateNote = useDashboard((s) => s.updateNote);
  const deleteNote = useDashboard((s) => s.deleteNote);
  const togglePin = useDashboard((s) => s.togglePin);
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingContent, setEditingContent] = useState("");
  const previousEditor = useRef<string | null>(null);
  // Keep drafts across research tabs while unmounting inactive panels.
  const [diaryDraft, setDiaryDraft] = useState<DiaryDraft>();
  const [exportDraft, setExportDraft] = useState<JournalExportDraft>();
  const [params, setParams] = useSearchParams();
  const tab = tabs.find(item => item.value === params.get("tab"))?.value ?? "poznamky";
  const setTab = (next: Tab) => {
    const updated = new URLSearchParams(params);
    if (next === "poznamky") updated.delete("tab");
    else updated.set("tab", next);
    setParams(updated, { replace: true, preventScrollReset: true });
  };
  const onTabKey = (e: ReactKeyboardEvent, idx: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIndex = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === null) return;
    e.preventDefault();
    const next = tabs[nextIndex];
    setTab(next.value);
    document.getElementById(`research-tab-${next.value}`)?.focus();
  };
  const [tagFilter, setTagFilter] = useState("");

  const sorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = notes.filter((n) => {
      if (tagFilter && !n.tags.includes(tagFilter)) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
    return [...filtered].sort((a, b) => {
      if (sortMode === "alpha") return a.title.localeCompare(b.title, localeTagFor(language));
      if (sortMode === "pinned") {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.date.localeCompare(a.date);
      }
      return b.date.localeCompare(a.date);
    });
  }, [notes, query, tagFilter, sortMode, language]);

  const en = language === "en";
  const editing = editingId === null ? undefined : notes.find((item) => item.id === editingId);
  // A filter must never hide an unfinished edit or offer to overwrite it.
  const showEditor = editing && !sorted.includes(editing);
  const displayed = showEditor ? [editing, ...sorted] : sorted;
  const filtering = Boolean(query || tagFilter);

  // Focus the title only on Edit, not while arrowing back through research tabs.
  // After saving or cancelling, filters may have removed the original trigger.
  useLayoutEffect(() => {
    if (editingId !== null) {
      document.getElementById("notebook-edit-title")?.focus();
    } else if (previousEditor.current !== null) {
      const trigger = document.getElementById("note-edit-" + previousEditor.current);
      (trigger ?? document.getElementById("notebook-search"))?.focus();
    }
    previousEditor.current = editingId;
  }, [editingId]);

  const handleSave = () => {
    if (!title.trim()) return alert(t("Vyplň název poznámky"));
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

  const startEdit = useCallback((note: Note) => {
    setEditingId(note.id);
    setEditingTitle(note.title);
    setEditingContent(note.content);
  }, []);

  return (
    <div className="instrument-page research-page">
      <Link to="/workspace" className="atlas-action">{en?"Research workspace":"Výzkumná plocha"} →</Link>
      <Link to="/signals" className="atlas-action">{en?"Science desk":"Vědecká observatoř"} →</Link>
      <SectionHeader level={1} title={t("Výzkum")} />

      <InstrumentTabs label={t("Výzkumné prostředí")} active={tab}>
        {tabs.map((tb, i) => (
          <button
            key={tb.value}
            id={`research-tab-${tb.value}`}
            type="button"
            role="tab"
            aria-selected={tab === tb.value}
            aria-controls={`research-panel-${tb.value}`}
            tabIndex={tab === tb.value ? 0 : -1}
            onClick={() => setTab(tb.value)}
            onKeyDown={(e) => onTabKey(e, i)}
          >
            <tb.icon size={17} weight="regular" aria-hidden="true" />
            {t(tb.label)}
          </button>
        ))}
      </InstrumentTabs>

      <div role="tabpanel" id="research-panel-denik" aria-labelledby="research-tab-denik" hidden={tab !== "denik"} tabIndex={0}>
        {tab === "denik" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání deníku")} />}>
            <DiaryPanel draft={diaryDraft} onChange={setDiaryDraft} />
          </Suspense>
        )}
      </div>
      <div role="tabpanel" id="research-panel-nicer" aria-labelledby="research-tab-nicer" hidden={tab !== "nicer"} tabIndex={0}>
        {tab === "nicer" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label="NICER" />}>
            <NicerPanel />
          </Suspense>
        )}
      </div>
      <div role="tabpanel" id="research-panel-archiv" aria-labelledby="research-tab-archiv" hidden={tab !== "archiv"} tabIndex={0}>
        {tab === "archiv" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Archiv a audit")} />}>
            <ArchiveAuditHub />
          </Suspense>
        )}
      </div>
      <div role="tabpanel" id="research-panel-knihovna" aria-labelledby="research-tab-knihovna" hidden={tab !== "knihovna"} tabIndex={0}>
        {tab === "knihovna" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání knihovny")} />}>
            <LibraryPanel />
          </Suspense>
        )}
      </div>
      <div role="tabpanel" id="research-panel-katalog" aria-labelledby="research-tab-katalog" hidden={tab !== "katalog"} tabIndex={0}>
        {tab === "katalog" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání katalogu publikací")} />}>
            <CatalogPanel />
          </Suspense>
        )}
      </div>
      <div role="tabpanel" id="research-panel-zdroje" aria-labelledby="research-tab-zdroje" hidden={tab !== "zdroje"} tabIndex={0}>
        {tab === "zdroje" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání externích zdrojů")} />}>
            <ExternalsPanel />
          </Suspense>
        )}
      </div>
      <div role="tabpanel" id="research-panel-radar" aria-labelledby="research-tab-radar" hidden={tab !== "radar"} tabIndex={0}>
        {tab === "radar" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání research radaru")} />}>
            <ResearchRadarPanel />
          </Suspense>
        )}
      </div>
      <div role="tabpanel" id="research-panel-pozorovani" aria-labelledby="research-tab-pozorovani" hidden={tab !== "pozorovani"} tabIndex={0}>
        {tab === "pozorovani" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání pozorování")} />}>
            <ObsLogPanel />
          </Suspense>
        )}
      </div>
      <div role="tabpanel" id="research-panel-export" aria-labelledby="research-tab-export" hidden={tab !== "export"} tabIndex={0}>
        {tab === "export" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání exportu deníku")} />}>
            <JournalExportPanel draft={exportDraft} onChange={setExportDraft} />
          </Suspense>
        )}
      </div>

      <div role="tabpanel" id="research-panel-poznamky" aria-labelledby="research-tab-poznamky" hidden={tab !== "poznamky"} tabIndex={0}>
        {tab === "poznamky" && (
          <div className="notebook">
            <div className="notebook-spread">
              <section className="notebook-leaf" aria-labelledby="note-draft-heading">
                <div className="notebook-title">
                  <h2 id="note-draft-heading">{en ? "New note" : "Nová poznámka"}</h2>
                  <a href="#note-archive">{en ? "Saved notes" : "Uložené"} · {notes.length}</a>
                </div>
                <NeuInput label={t("Název poznámky")} placeholder={t("Název poznámky")} value={title} onChange={setTitle} />
                <WritingField kind="note" label={t("Obsah poznámky")} placeholder={t("Obsah poznámky…")}
                  value={content} onChange={setContent} fallback={title || content || tagsInput ? undefined : sorted[0]} />
                <NeuInput label={t("Tagy, oddělené čárkou")} placeholder={t("tagy, oddělené čárkou")}
                  value={tagsInput} onChange={setTagsInput} />
                <div className="notebook-save">
                  <p className="notebook-tip">{t("Tip: poznámky se ukládají lokálně")}</p>
                  <NeuButton variant="primary" icon={FloppyDisk} onClick={handleSave}>{t("Uložit poznámku")}</NeuButton>
                </div>
              </section>
              <section className="notebook-leaf notebook-margin" aria-labelledby="note-files-heading">
                <h2 id="note-files-heading">{en ? "Files and tags" : "Soubory a štítky"}</h2>
                <Suspense fallback={<Skeleton className="h-16 w-full" label={t("Načítání nástrojů poznámek")} />}>
                  <NotesTools tagFilter={tagFilter} onTagFilter={setTagFilter} />
                </Suspense>
                <details className="notebook-help notebook-tip">
                  <summary>{en ? "Writing equations in LaTeX" : "Jak psát vzorce v LaTeXu"}</summary>
                  <p>{en
                    ? "Select an expression and choose Inline or Display. With no selection, type over the highlighted x."
                    : "Označ výraz a zvol Vzorec nebo Blok. Bez výběru se vloží zvýrazněné x, které můžeš přepsat."}</p>
                  <p><code>{"\\(E=mc^2\\)"}</code> · {en ? "inline" : "v řádku"}</p>
                  <p><code>{"\\[E=mc^2\\]"}</code> · {en ? "separate line" : "samostatně"}</p>
                </details>
              </section>
            </div>

            <section className="notebook-archive" aria-labelledby="note-archive">
              <div className="notebook-title">
                <h2 id="note-archive" tabIndex={-1}>{en ? "Saved notes" : "Uložené poznámky"}</h2>
                <p role="status">{en ? "Showing" : "Zobrazeno"} {sorted.length} / {notes.length}</p>
              </div>
              <div className="notebook-search">
                <NeuInput icon={MagnifyingGlass} placeholder={t("Hledat v poznámkách…")} ariaLabel={t("Hledat v poznámkách")}
                  id="notebook-search" value={query} onChange={setQuery} />
                <div className="research-sort" role="group" aria-label={t("Seřadit poznámky")}>
                  {sortOptions.map((opt) => (
                    <button key={opt.value} type="button" className="field-filter"
                      onClick={() => setSortMode(opt.value)} aria-pressed={sortMode === opt.value}>
                      {t(opt.label)}
                    </button>
                  ))}
                </div>
                {filtering && (
                  <button type="button" className="notebook-clear" onClick={() => {
                    setQuery("");
                    setTagFilter("");
                    document.getElementById("notebook-search")?.focus();
                  }}>{en ? "Clear filters" : "Vymazat filtry"}</button>
                )}
              </div>
              {editing && (
                <p className="notebook-tip">{en
                  ? "Save or cancel the open edit before editing another note. It stays visible while you filter."
                  : "Před úpravou další poznámky rozepsané změny ulož nebo zruš. Otevřený editor zůstane vidět i při filtrování."}</p>
              )}
              {displayed.length === 0 ? (
                <EmptyState icon={NotePencilIcon} text={t("Žádné poznámky nenalezeny")} />
              ) : (
                <div className="note-records">
                  {displayed.map((note) => (
                    <NoteRecord key={note.id} note={note} locked={Boolean(editing)}
                      onPin={togglePin} onEdit={startEdit} onDelete={deleteNote}
                      editor={editingId === note.id && (
                        <div className="note-edit">
                          <NeuInput id="notebook-edit-title" value={editingTitle} onChange={setEditingTitle}
                            label={t("Název upravované poznámky")} placeholder={t("Název poznámky")} />
                          <WritingField kind="edit" value={editingContent} onChange={setEditingContent}
                            label={t("Obsah upravované poznámky")} />
                          <div className="note-edit-buttons">
                            <NeuButton size="sm" variant="primary" icon={FloppyDisk} onClick={() => {
                              updateNote(note.id, { title: editingTitle, content: editingContent });
                              setEditingId(null);
                            }}>{t("Uložit")}</NeuButton>
                            <NeuButton size="sm" onClick={() => setEditingId(null)}>{t("Zrušit")}</NeuButton>
                          </div>
                        </div>
                      )}
                    />
                  ))}
                </div>
              )}
            </section>

            {resources.length > 0 && (
              <NeuCard variant="raised-lg" className="mt-8 p-6">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkle size={16} className="text-[var(--nm-accent)]" weight="fill" />
                  <h2 className="font-semibold">{t("Odkazovaná literatura a zdroje")}</h2>
                </div>
                <p className="text-xs text-[var(--nm-muted)] mb-4">
                  {t("Rychlý přístup ke klíčovým publikacím a datasetům")}
                </p>
                <div className="ap-charts flex gap-4 overflow-x-auto pb-2">
                  {resources.map((resource) => {
                    const Icon = resourceIcons[resource.kind];
                    return (
                      <div
                        key={resource.id}
                        className="nm-raised-sm rounded-2xl p-4 min-w-[180px] flex flex-col gap-2"
                      >
                        <div className="flex items-start">
                          <div className="nm-raised-sm w-11 h-11 rounded-xl flex items-center justify-center">
                            <Icon size={18} className="text-[var(--nm-accent)]" weight="light" />
                          </div>
                          <NeuBadge tone="indigo" className="ml-auto">
                            {t(resourceLabels[resource.kind])}
                          </NeuBadge>
                        </div>
                        <p className="text-sm font-semibold">{resource.title}</p>
                        {resource.url ? (
                          <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 text-[11px] font-semibold text-[var(--nm-accent)] hover:underline"
                          >
                            <ArrowSquareOut size={11} weight="light" />
                            {t("Otevřít")}
                          </a>
                        ) : (
                          <span className="text-[10px] text-[var(--nm-muted)]">{t("Bez odkazu")}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </NeuCard>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
