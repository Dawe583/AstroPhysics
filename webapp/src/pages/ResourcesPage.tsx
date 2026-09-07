import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  FileText,
  GraduationCap,
  Database,
  Zap,
  Globe,
  Search,
  ExternalLink,
  ChevronDown,
  Save,
  Trash2,
  Layers,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useDashboard } from "@/store";
import {
  NeuCard,
  NeuButton,
  NeuBadge,
  NeuInput,
  SectionHeader,
  EmptyState,
} from "@/components/ui";
import type { Resource } from "@/lib/types";

type KindFilter = "all" | Resource["kind"];
type BadgeTone = "neutral" | "indigo" | "green" | "blue" | "orange" | "red";

const kindIcons: Record<Resource["kind"], LucideIcon> = {
  paper: FileText,
  book: BookOpen,
  course: GraduationCap,
  dataset: Database,
  tool: Zap,
  link: Globe,
};

const kindBadges: Record<Resource["kind"], { tone: BadgeTone; label: string }> = {
  book: { tone: "blue", label: "Kniha" },
  paper: { tone: "indigo", label: "Publikace" },
  course: { tone: "neutral", label: "Kurz" },
  dataset: { tone: "green", label: "Dataset" },
  tool: { tone: "orange", label: "Nástroj" },
  link: { tone: "blue", label: "Odkaz" },
};

const tabs: { key: KindFilter; label: string; icon: LucideIcon }[] = [
  { key: "all", label: "Vše", icon: Layers },
  { key: "book", label: "Knihy", icon: BookOpen },
  { key: "paper", label: "Publikace", icon: FileText },
  { key: "course", label: "Kurzy", icon: GraduationCap },
  { key: "dataset", label: "Datasety", icon: Database },
  { key: "tool", label: "Nástroje", icon: Zap },
  { key: "link", label: "Odkazy", icon: Globe },
];

const pressedShadow =
  "inset 3px 3px 6px var(--nm-shadow-dark), inset -3px -3px 6px var(--nm-shadow-light)";

export default function ResourcesPage() {
  const resources = useDashboard((s) => s.resources);
  const addResource = useDashboard((s) => s.addResource);
  const deleteResource = useDashboard((s) => s.deleteResource);

  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<Resource["kind"]>("book");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");

  const counts = useMemo(() => {
    const c: Record<KindFilter, number> = {
      all: resources.length,
      book: 0,
      paper: 0,
      course: 0,
      dataset: 0,
      tool: 0,
      link: 0,
    };
    for (const r of resources) c[r.kind] += 1;
    return c;
  }, [resources]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (kindFilter !== "all" && r.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        (r.note ?? "").toLowerCase().includes(q)
      );
    });
  }, [resources, kindFilter, query]);

  const handleSave = () => {
    if (!title.trim()) return;
    addResource({
      id: crypto.randomUUID(),
      title: title.trim(),
      kind: kind as Resource["kind"],
      url: url.trim() || undefined,
      note: note.trim() || undefined,
    });
    setTitle("");
    setKind("book");
    setUrl("");
    setNote("");
    setOpen(false);
  };

  return (
    <div>
      <SectionHeader
        eyebrow="KNIHOVNA"
        title="Zdroje a literatura"
        sub="Knihy, datasety, kurzy a nástroje pro každý projekt"
        icon={BookOpen}
      />

      <div className="flex gap-2 flex-wrap mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = kindFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setKindFilter(tab.key)}
              className={`nm-btn rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 ${
                active ? "text-indigo-600" : ""
              }`}
              style={active ? { boxShadow: pressedShadow } : undefined}
            >
              <Icon className="size-3.5 shrink-0" strokeWidth={2} />
              {tab.label} ({counts[tab.key]})
            </button>
          );
        })}
      </div>

      <NeuInput
        value={query}
        onChange={setQuery}
        icon={Search}
        placeholder="Hledat zdroj..."
        className="w-full max-w-md mb-6"
      />

      {filtered.length === 0 ? (
        <EmptyState icon={BookOpen} text="Žádné zdroje neodpovídají filtrům" />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((r) => {
              const KindIcon = kindIcons[r.kind];
              const badge = kindBadges[r.kind];
              return (
                <motion.div
                  key={r.id}
                  layout
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                >
                  <NeuCard
                    variant="raised"
                    className="p-6 flex flex-col gap-3 group relative"
                  >
                    <div className="flex items-start">
                      <div className="nm-raised-sm w-14 h-14 rounded-2xl flex items-center justify-center">
                        <KindIcon className="text-indigo-500" size={26} strokeWidth={2} />
                      </div>
                      <NeuBadge tone={badge.tone} className="ml-auto">
                        {badge.label}
                      </NeuBadge>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--nm-text)]">
                      {r.title}
                    </h3>
                    {r.note && (
                      <p className="text-sm text-[var(--nm-muted)] line-clamp-2">
                        {r.note}
                      </p>
                    )}
                    {r.url ? (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nm-btn px-4 py-2 rounded-xl text-xs font-semibold text-indigo-500 flex items-center gap-2 self-start"
                      >
                        <ExternalLink size={13} strokeWidth={2} />
                        Otevřít zdroj
                      </a>
                    ) : (
                      <span className="text-[11px] text-[var(--nm-muted)]">
                        Bez odkazu
                      </span>
                    )}
                    <button
                      type="button"
                      title="Odebrat"
                      onClick={() => {
                        if (window.confirm("Odebrat zdroj?")) deleteResource(r.id);
                      }}
                      className="nm-btn p-2 rounded-lg opacity-0 group-hover:opacity-100 absolute top-3 right-3"
                    >
                      <Trash2 size={14} className="text-red-500" strokeWidth={2} />
                    </button>
                  </NeuCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <NeuCard variant="raised-lg" className="mt-8">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="w-full flex items-center justify-between p-5"
        >
          <span className="font-semibold text-[var(--nm-text)]">
            Přidat nový zdroj
          </span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} className="flex items-center">
            <ChevronDown className="size-4 text-[var(--nm-muted)]" strokeWidth={2} />
          </motion.span>
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="p-5 pt-0 flex flex-col gap-3">
                <NeuInput
                  value={title}
                  onChange={setTitle}
                  placeholder="Název zdroje"
                />
                <div className="relative">
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value as Resource["kind"])}
                    className="nm-btn w-full px-4 py-2 text-sm bg-transparent appearance-none outline-none cursor-pointer"
                  >
                    <option value="book">Kniha</option>
                    <option value="paper">Publikace</option>
                    <option value="course">Kurz</option>
                    <option value="dataset">Dataset</option>
                    <option value="tool">Nástroj</option>
                    <option value="link">Odkaz</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-[var(--nm-muted)] pointer-events-none" strokeWidth={2} />
                </div>
                <NeuInput
                  value={url}
                  onChange={setUrl}
                  placeholder="URL odkaz (nepovinné)"
                />
                <NeuInput
                  value={note}
                  onChange={setNote}
                  placeholder="Poznámka (nepovinná)"
                />
                <NeuButton variant="primary" icon={Save} onClick={handleSave} className="self-start">
                  Uložit zdroj
                </NeuButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </NeuCard>
    </div>
  );
}
