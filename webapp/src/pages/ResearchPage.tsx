import { lazy, Suspense, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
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
import { format, parseISO } from "date-fns";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor, localeTagFor } from "@/lib/utils";
import { MathText } from "@/components/ui/MathText";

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

type Tab = "nicer" | "poznamky" | "denik" | "knihovna" | "katalog" | "zdroje" | "radar" | "pozorovani" | "export";

const tabs: { value: Tab; label: string; icon: Icon }[] = [
  { value: "poznamky", label: "Poznámky", icon: NotePencilIcon },
  { value: "denik", label: "Deník", icon: Calendar },
  { value: "nicer", label: "NICER", icon: Database },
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

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setEditingTitle(note.title);
    setEditingContent(note.content);
  };

  return (
    <div className="min-w-0">
      <SectionHeader
        level={1}
        eyebrow={t("LABORATOŘ POZNÁMEK")}
        title={t("Výzkum")}
        sub={t("Poznámky, myšlenky a zdroje na jednom místě")}
        icon={NotePencilIcon}
      />

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0" role="tablist" aria-label={t("Výzkumné prostředí")}>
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
            className={`nm-btn min-h-11 shrink-0 rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 ${
              tab === tb.value ? "pressed text-[var(--nm-accent)]" : ""
            }`}
          >
            <tb.icon size={14} weight="light" aria-hidden="true" />
            {t(tb.label)}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="research-panel-denik" aria-labelledby="research-tab-denik" hidden={tab !== "denik"} tabIndex={0}>
        {tab === "denik" && (
          <Suspense fallback={<Skeleton className="h-64 w-full" label={t("Načítání deníku")} />}>
            <DiaryPanel />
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
            <JournalExportPanel />
          </Suspense>
        )}
      </div>

      <div role="tabpanel" id="research-panel-poznamky" aria-labelledby="research-tab-poznamky" hidden={tab !== "poznamky"} tabIndex={0}>
        {tab === "poznamky" && (
      <>
      <Suspense fallback={<Skeleton className="h-16 w-full" label={t("Načítání nástrojů poznámek")} />}>
        <NotesTools tagFilter={tagFilter} onTagFilter={setTagFilter} />
      </Suspense>
      <NeuCard variant="raised-lg" className="mb-6 p-4 sm:p-6">
        <div className="flex flex-col gap-3">
          <NeuInput placeholder={t("Název poznámky")} value={title} onChange={setTitle} ariaLabel={t("Název poznámky")} />
          <textarea
            aria-label={t("Obsah poznámky")}
            className="nm-input p-4 w-full resize-none"
            rows={3}
            placeholder={t("Obsah poznámky…")}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <NeuInput
            placeholder={t("tagy, oddělené čárkou")} ariaLabel={t("Tagy, oddělené čárkou")}
            value={tagsInput}
            onChange={setTagsInput}
          />
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <span className="text-xs text-[var(--nm-muted)]">
              {t("Tip: poznámky se ukládají lokálně")}
            </span>
            <NeuButton variant="primary" icon={FloppyDisk} onClick={handleSave}>
              {t("Uložit poznámku")}
            </NeuButton>
          </div>
        </div>
      </NeuCard>

      <div className="flex flex-wrap gap-3 mb-6">
        <NeuInput
          icon={MagnifyingGlass}
          placeholder={t("Hledat v poznámkách…")} ariaLabel={t("Hledat v poznámkách")}
          value={query}
          onChange={setQuery}
          className="w-full sm:w-64"
        />
        <div className="research-sort flex flex-wrap gap-2" role="group" aria-label={t("Seřadit poznámky")}>
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSortMode(opt.value)} aria-pressed={sortMode === opt.value}
              className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${
                sortMode === opt.value ? "pressed text-[var(--nm-accent)]" : ""
              }`}
            >
              {t(opt.label)}
            </button>
          ))}
        </div>
      </div>

      {sorted.length === 0 ? (
        <EmptyState icon={NotePencilIcon} text={t("Žádné poznámky nenalezeny")} />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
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
                >
                  <NeuCard variant="raised" className="group relative flex min-w-0 flex-col gap-3 p-4 sm:p-5">
                    <div className="flex items-center">
                      {note.pinned ? (
                        <Bookmark size={16} className="text-[var(--nm-accent)]" weight="fill" />
                      ) : (
                        <Bookmark size={16} className="text-[var(--nm-muted)]" weight="light" />
                      )}
                      <button
                        type="button"
                        title={t("Připnout/Odepnout")} aria-label={note.pinned ? t("Odepnout poznámku {title}", { title: note.title }) : t("Připnout poznámku {title}", { title: note.title })} aria-pressed={note.pinned}
                        onClick={() => togglePin(note.id)}
                        className="nm-btn p-1.5 rounded-lg ml-auto opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 [@media(pointer:coarse)]:opacity-100"
                      >
                        {note.pinned ? (
                          <Bookmark size={14} weight="fill" />
                        ) : (
                          <Bookmark size={14} weight="light" />
                        )}
                      </button>
                    </div>

                    {isEditing ? (
                      <div className="flex flex-col gap-2">
                        <NeuInput
                          value={editingTitle}
                          onChange={setEditingTitle}
                          placeholder={t("Název poznámky")} ariaLabel={t("Název upravované poznámky")}
                        />
                        <textarea
                          aria-label={t("Obsah upravované poznámky")}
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
                            {t("Uložit")}
                          </NeuButton>
                          <NeuButton size="sm" onClick={() => setEditingId(null)}>
                            {t("Zrušit")}
                          </NeuButton>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h2 className="break-words text-lg font-semibold leading-snug">{note.title}</h2>
                        <div className="min-w-0 break-words text-sm leading-6 text-[var(--nm-muted)]">
                          <MathText text={note.content} />
                        </div>
                        <p className="text-[10px] text-[var(--nm-muted)]">
                          {format(parseISO(note.date), "d. MMMM yyyy", { locale: dateLocaleFor(language) })}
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

                    <div className="absolute top-3 right-12 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 focus-within:opacity-100 [@media(pointer:coarse)]:opacity-100">
                      <button
                        type="button"
                        aria-label={t("Upravit poznámku {title}", { title: note.title })} onClick={() => startEdit(note)}
                        className="nm-btn p-1.5 rounded-lg"
                      >
                        <Pencil size={13} weight="light" />
                      </button>
                      <button
                        type="button"
                        aria-label={t("Smazat poznámku {title}", { title: note.title })}
                        onClick={() => {
                          if (window.confirm(t("Smazat poznámku?"))) deleteNote(note.id);
                        }}
                        className="nm-btn p-1.5 rounded-lg"
                      >
                        <Trash size={13} weight="light" />
                      </button>
                    </div>
                  </NeuCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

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
      </>
      )}
      </div>
    </div>
  );
}
