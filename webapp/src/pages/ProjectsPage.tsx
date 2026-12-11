import {memo, useState} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fade200 } from "@/lib/motion";
import {
  FolderIcon,
  MagnifyingGlass,
  CaretDown,
  PlayCircle,
  CheckCircle,
  Lightning,
  Plus,
  Minus,
  ArrowSquareOut,
} from "@/lib/icons";
import { useDashboard } from "@/store";
import {
  NeuCard,
  NeuButton,
  NeuBadge,
  NeuProgress,
  SectionHeader,
  EmptyState,
  NeuInput,
} from "@/components/ui";
import type { ProjectStatus } from "@/lib/types";
import { useI18n } from "@/lib/i18n/store";
import { localeTagFor } from "@/lib/utils";

type FilterValue = "all" | ProjectStatus;
type SortKey = "number" | "progress" | "name";

const filterPills: { value: FilterValue; label: string }[] = [
  { value: "all", label: "Vše" },
  { value: "planned", label: "Plánováno" },
  { value: "active", label: "Aktivní" },
  { value: "completed", label: "Dokončeno" },
  { value: "paused", label: "Pozastaveno" },
];

const statusBadge: Record<
  ProjectStatus,
  { tone: "neutral" | "indigo" | "green" | "orange"; label: string }
> = {
  planned: { tone: "neutral", label: "Plánováno" },
  active: { tone: "indigo", label: "Aktivní" },
  completed: { tone: "green", label: "Dokončeno" },
  paused: { tone: "orange", label: "Pozastaveno" },
};

const priorityDot: Record<string, { cls: string; key: string }> = {
  high: { cls: "bg-[var(--nm-tone-red)]", key: "Vysoká priorita" },
  medium: { cls: "bg-[var(--nm-tone-orange)]", key: "Střední priorita" },
  low: { cls: "bg-[var(--nm-tone-blue)]", key: "Nízká priorita" },
};

const clamp = (n: number) => Math.max(0, Math.min(100, n));

function ProjectsPage() {
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const projects = useDashboard((s) => s.projects);
  const setProjectStatus = useDashboard((s) => s.setProjectStatus);
  const setProjectProgress = useDashboard((s) => s.setProjectProgress);
  const addProject = useDashboard((s) => s.addProject);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");
  const [sort, setSort] = useState<SortKey>("number");

  const activeCount = projects.filter((p) => p.status === "active").length;
  const completedCount = projects.filter((p) => p.status === "completed").length;
  const plannedCount = projects.filter((p) => p.status === "planned").length;
  const pausedCount = projects.filter((p) => p.status === "paused").length;

  const q = query.trim().toLowerCase();
  const byFilter =
    filter === "all" ? projects : projects.filter((p) => p.status === filter);
  const byQuery = q
    ? byFilter.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      )
    : byFilter;
  const visibleProjects = [...byQuery].sort((a, b) => {
    if (sort === "progress") return b.progress - a.progress;
    if (sort === "name") return a.name.localeCompare(b.name, localeTagFor(language));
    return a.number.localeCompare(b.number, undefined, { numeric: true });
  });

  const handleCreateProject = () => {
    const name = newName.trim();
    if (!name) return;
    const maxNumber = projects.reduce((max, p) => {
      const n = Number.parseInt(p.number, 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);
    addProject({
      id: crypto.randomUUID(),
      number: String(maxNumber + 1).padStart(2, "0"),
      name,
      description: newDescription.trim(),
      status: "planned",
      priority: "medium",
      progress: 0,
      tags: [],
      links: [],
    });
    setCreating(false);
    setNewName("");
    setNewDescription("");
    setQuery("");
    setFilter("all");
  };

  const createProjectCard = (
            <motion.div
              key="new-project"
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={fade200}
              className="flex min-h-[220px] flex-col items-center justify-center rounded-nm-lg border-2 border-dashed border-[color-mix(in_srgb,var(--nm-muted)_45%,transparent)] p-6 text-[var(--nm-muted)]"
            >
              {creating ? (
                <form
                  className="flex w-full flex-col gap-3"
                  onSubmit={(e) => { e.preventDefault(); handleCreateProject(); }}
                >
                  <NeuInput
                    label={t("Název nového projektu")}
                    value={newName}
                    onChange={setNewName}
                    placeholder={t("Název nového projektu")}
                    autoFocus
                  />
                  <NeuInput
                    label={t("Popis nového projektu (nepovinné)")}
                    value={newDescription}
                    onChange={setNewDescription}
                    placeholder={t("Popis nového projektu (nepovinné)")}
                  />
                  <div className="flex flex-wrap gap-2">
                    <NeuButton type="submit" variant="primary" size="sm" disabled={!newName.trim()}>
                      {t("Vytvořit projekt")}
                    </NeuButton>
                    <NeuButton
                      type="button"
                      size="sm"
                      onClick={() => { setCreating(false); setNewName(""); setNewDescription(""); }}
                    >
                      {t("Zrušit")}
                    </NeuButton>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreating(true)}
                  className="flex min-h-[180px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-nm-lg text-[var(--nm-muted)] transition-colors hover:text-[var(--nm-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nm-accent)]"
                >
                  <Plus size={28} weight="light" aria-hidden="true" />
                  <span className="text-sm font-semibold">{t("Přidat projekt")}</span>
                  <span className="text-[11px] text-[var(--nm-muted)]">
                    {t("Nový výzkumný projekt")}
                  </span>
                </button>
              )}
            </motion.div>
  );

  return (
    <div>
      <SectionHeader level={1}
        eyebrow={t("VÝZKUMNÉ FRONTY")}
        title={t("Projekty")}
        sub={t("Od numerických základů po kosmologii — každý projekt má kód, data a reflexi")}
        icon={FolderIcon}
      />

      {projects.some((p) => /^p[1-5]$/.test(p.id)) && (
        <p className="mb-4 text-xs text-[var(--nm-muted)]">{t("Toto je ukázkový studijní plán s předvyplněnými položkami — uprav ho nebo smaž. Procenta, splněné úkoly a milníky nejsou tvůj skutečný pokrok.")}</p>
      )}

      <NeuCard variant="raised-sm" className="mb-6 flex flex-wrap items-center gap-3 p-3 sm:p-4">
        <NeuInput
          className="w-full min-w-0 sm:w-56"
          value={query}
          onChange={setQuery}
          placeholder={t("Hledat projekt…")} ariaLabel={t("Hledat projekt")}
          icon={MagnifyingGlass}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("Filtrovat projekty podle stavu")}>
          {filterPills.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)} aria-pressed={filter === f.value}
              className={`nm-btn rounded-nm-full px-4 py-1.5 text-xs font-semibold ${
                filter === f.value ? "pressed text-[var(--nm-accent)]" : ""
              }`}
            >
              {t(f.label)}
            </button>
          ))}
        </div>
        <div className="relative ml-auto">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)} aria-label={t("Seřadit projekty")}
            className="nm-btn appearance-none bg-transparent px-4 py-1.5 text-xs"
          >
            <option value="number">{t("Podle čísla")}</option>
            <option value="progress">{t("Podle pokroku")}</option>
            <option value="name">{t("Abecedně")}</option>
          </select>
          <CaretDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--nm-muted)]"
            weight="light"
          />
        </div>
      </NeuCard>

      <div className="mb-6 flex flex-wrap gap-2">
        <NeuBadge tone="indigo">{t("Aktivní")} {activeCount}</NeuBadge>
        <NeuBadge tone="green">{t("Dokončeno")} {completedCount}</NeuBadge>
        <NeuBadge tone="blue">{t("Plánováno")} {plannedCount}</NeuBadge>
        <NeuBadge tone="orange">{t("Pozastaveno")} {pausedCount}</NeuBadge>
      </div>

      {visibleProjects.length === 0 ? (
        <>
          <EmptyState text={t("Žádné projekty neodpovídají filtrům")} icon={FolderIcon} />
          <div className="mt-4">{createProjectCard}</div>
        </>
      ) : (
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((p) => {
              const badge = statusBadge[p.status];
              const dot = priorityDot[p.priority];
              return (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={fade200}
                >
                  <NeuCard variant="raised" className="flex h-full flex-col gap-4 p-4 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="mono nm-raised-sm rounded-lg px-2.5 py-1.5 text-xs font-extrabold">
                        {p.number}
                      </span>
                      <h2 className="min-w-0 break-words text-lg font-semibold">{p.name}</h2>
                      <span
                        title={t(dot.key)}
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-nm-full ${dot.cls}`}
                      />
                      <span className="sr-only">{t(dot.key)}</span>
                      <NeuBadge tone={badge.tone} className="ml-auto shrink-0">
                        {t(badge.label)}
                      </NeuBadge>
                    </div>

                    <p className="break-words text-sm text-[var(--nm-muted)]">{p.description}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {p.tags.map((tag) => (
                        <span key={tag} className="nm-pill px-3 py-0.5 text-[11px]">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div>
                      <div className="mb-1.5 text-[11px] font-semibold text-[var(--nm-muted)]">
                        {t("Pokrok")}
                      </div>
                      <NeuProgress value={p.progress} showLabel ariaLabel={t("Pokrok projektu {name}", { name: p.name })} />
                    </div>

                    {p.links.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {p.links.map((l) => (
                          <a
                            key={l.href}
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nm-btn inline-flex min-h-[44px] max-w-full items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] [overflow-wrap:anywhere]"
                          >
                            <ArrowSquareOut size={12} weight="light" />
                            {l.label}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-[var(--nm-muted)]">{t("Žádné odkazy")}</p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[color-mix(in_srgb,var(--nm-muted)_14%,transparent)] pt-2">
                      <NeuButton
                        size="sm"
                        icon={PlayCircle}
                        onClick={() => setProjectStatus(p.id, "active")}
                        disabled={p.status === "active"}
                      >
                        {t("Aktivovat")}
                      </NeuButton>
                      <NeuButton
                        size="sm"
                        icon={CheckCircle}
                        onClick={() => setProjectStatus(p.id, "completed")}
                      >
                        {t("Dokončit")}
                      </NeuButton>
                      <NeuButton
                        size="sm"
                        icon={Lightning}
                        onClick={() => setProjectStatus(p.id, "paused")}
                        disabled={p.status === "paused"}
                      >
                        {t("Pozastavit")}
                      </NeuButton>
                      <div className="ml-auto flex items-center gap-1">
                        <NeuButton
                          size="sm"
                          icon={Minus} ariaLabel={t("Snížit pokrok projektu {name} o 10\u00A0%", { name: p.name })}
                          onClick={() => setProjectProgress(p.id, clamp(p.progress - 10))}
                        />
                        <span className="nm-inset-sm tnum mono rounded-lg px-3 py-1 text-xs font-bold">
                          {p.progress}&nbsp;%
                        </span>
                        <NeuButton
                          size="sm"
                          icon={Plus} ariaLabel={t("Zvýšit pokrok projektu {name} o 10\u00A0%", { name: p.name })}
                          onClick={() => setProjectProgress(p.id, clamp(p.progress + 10))}
                        />
                      </div>
                    </div>
                  </NeuCard>
                </motion.div>
              );
            })}
            {createProjectCard}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default memo(ProjectsPage);
