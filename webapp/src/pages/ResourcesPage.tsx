import {memo, useMemo, useState} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookIcon,
  NotePencilIcon,
  GraduationCapIcon,
  Database,
  Lightning,
  Globe,
  MagnifyingGlass,
  ArrowSquareOut,
  CaretDown,
  FloppyDisk,
  Trash,
  ListChecks,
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
} from "@/components/ui";
import type { Resource } from "@/lib/types";
import { easeOutExpo, fade200 } from "@/lib/motion";
import { useI18n } from "@/lib/i18n/store";

type KindFilter = "all" | Resource["kind"];
type BadgeTone = "neutral" | "indigo" | "green" | "blue" | "orange" | "red";

const kindIcons: Record<Resource["kind"], Icon> = {
  paper: NotePencilIcon,
  book: BookIcon,
  course: GraduationCapIcon,
  dataset: Database,
  tool: Lightning,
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

const tabs: { key: KindFilter; label: string; icon: Icon }[] = [
  { key: "all", label: "Vše", icon: ListChecks },
  { key: "book", label: "Knihy", icon: BookIcon },
  { key: "paper", label: "Publikace", icon: NotePencilIcon },
  { key: "course", label: "Kurzy", icon: GraduationCapIcon },
  { key: "dataset", label: "Datasety", icon: Database },
  { key: "tool", label: "Nástroje", icon: Lightning },
  { key: "link", label: "Odkazy", icon: Globe },
];

const pressedShadow =
  "inset 3px 3px 6px var(--nm-shadow-dark), inset -3px -3px 6px var(--nm-shadow-light)";

function ResourcesPage() {
  const resources = useDashboard((s) => s.resources);
  const addResource = useDashboard((s) => s.addResource);
  const deleteResource = useDashboard((s) => s.deleteResource);
  const { t } = useI18n();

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
      <SectionHeader level={1}
        eyebrow={t("KNIHOVNA")}
        title={t("Zdroje a literatura")}
        sub={t("Knihy, datasety, kurzy a nástroje pro každý projekt")}
        icon={BookIcon}
      />

      <div className="mb-5 flex flex-wrap gap-2 sm:mb-6" role="group" aria-label={t("Filtrovat zdroje podle druhu")}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = kindFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setKindFilter(tab.key)} aria-pressed={active}
              className={`nm-btn min-h-11 rounded-nm-full px-3 py-2 text-xs font-semibold flex items-center gap-1.5 sm:px-4 ${
                active ? "text-[var(--nm-accent)]" : ""
              }`}
              style={active ? { boxShadow: pressedShadow } : undefined}
            >
              <Icon className="size-3.5 shrink-0" weight={active ? "fill" : "light"} />
              {t(tab.label)} (<span className="tnum">{counts[tab.key]}</span>)
            </button>
          );
        })}
      </div>

      <NeuInput
        value={query}
        onChange={setQuery}
        icon={MagnifyingGlass}
        placeholder={t("Hledat zdroj…")} ariaLabel={t("Hledat zdroj")}
        className="mb-6 w-full sm:max-w-md"
      />

      {filtered.length === 0 ? (
        <EmptyState icon={BookIcon} text={t("Žádné zdroje neodpovídají filtrům")} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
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
                  transition={{ duration: 0.2, ease: easeOutExpo }}
                >
                  <NeuCard
                    variant="raised"
                    className="p-4 flex flex-col gap-3 group relative sm:p-5 lg:p-6"
                  >
                    <div className="flex items-start pr-12">
                      <div className="nm-raised-sm w-14 h-14 rounded-2xl flex items-center justify-center">
                        <KindIcon className="text-[var(--nm-accent)]" size={26} weight="light" />
                      </div>
                      <NeuBadge tone={badge.tone} className="ml-auto">
                        {t(badge.label)}
                      </NeuBadge>
                    </div>
                    <h2 className="break-words text-lg font-semibold text-[var(--nm-text)]">
                      {r.title}
                    </h2>
                    {r.note && (
                      <p className="text-sm text-[var(--nm-muted)] break-words">
                        {r.note}
                      </p>
                    )}
                    {r.url ? (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nm-btn inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl px-4 py-2 text-xs font-semibold text-[var(--nm-accent)]"
                      >
                        <ArrowSquareOut size={13} weight="light" />
                        {t("Otevřít zdroj")}
                      </a>
                    ) : (
                      <span className="text-[11px] text-[var(--nm-muted)]">
                        {t("Bez odkazu")}
                      </span>
                    )}
                    <button
                      type="button"
                      title={t("Odebrat")} aria-label={t("Odebrat zdroj {title}", { title: r.title })}
                      onClick={() => {
                        if (window.confirm(t("Odebrat zdroj?"))) deleteResource(r.id);
                      }}
                      className="nm-btn min-h-11 min-w-11 rounded-lg absolute right-3 top-3 opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nm-accent)] [@media(hover:hover)]:sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                    >
                      <Trash size={14} className="text-[var(--nm-tone-red)]" weight="light" />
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
          aria-expanded={open}
          aria-controls="resources-add-panel"
          className="w-full flex items-center justify-between p-5"
        >
          <span className="font-semibold text-[var(--nm-text)]">
            {t("Přidat nový zdroj")}
          </span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={fade200} className="flex items-center">
            <CaretDown className="size-4 text-[var(--nm-muted)]" weight="light" />
          </motion.span>
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              id="resources-add-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: easeOutExpo }}
              className="overflow-hidden"
            >
              <div className="p-5 pt-0 flex flex-col gap-3">
                <NeuInput
                  value={title}
                  onChange={setTitle}
                  placeholder={t("Název zdroje")} ariaLabel={t("Název zdroje")}
                />
                <div className="relative">
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value as Resource["kind"])} aria-label={t("Druh zdroje")}
                    className="nm-btn w-full px-4 py-2 text-sm bg-transparent appearance-none cursor-pointer"
                  >
                    <option value="book">{t("Kniha")}</option>
                    <option value="paper">{t("Publikace")}</option>
                    <option value="course">{t("Kurz")}</option>
                    <option value="dataset">{t("Dataset")}</option>
                    <option value="tool">{t("Nástroj")}</option>
                    <option value="link">{t("Odkaz")}</option>
                  </select>
                  <CaretDown className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-[var(--nm-muted)] pointer-events-none" weight="light" />
                </div>
                <NeuInput
                  value={url}
                  onChange={setUrl}
                  placeholder={t("URL odkaz (nepovinné)")} ariaLabel={t("URL odkazu (nepovinné)")}
                />
                <NeuInput
                  value={note}
                  onChange={setNote}
                  placeholder={t("Poznámka (nepovinná)")} ariaLabel={t("Poznámka (nepovinná)")}
                />
                <NeuButton variant="primary" icon={FloppyDisk} onClick={handleSave} className="self-start">
                  {t("Uložit zdroj")}
                </NeuButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </NeuCard>
    </div>
  );
}

export default memo(ResourcesPage);
