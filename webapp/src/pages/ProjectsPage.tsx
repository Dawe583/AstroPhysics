import { memo, useState } from "react";
import { CatalogueDesk } from "@/components/catalogue/CatalogueDesk";
import {
  FolderIcon,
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
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");
  const [sort, setSort] = useState<SortKey>("number");

  const q = query.trim().toLowerCase();
  const matches = q ? projects.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.tags.some(tag => tag.toLowerCase().includes(q))
  ) : projects;
  const byQuery = filter === "all" ? matches : matches.filter(p => p.status === filter);
  const visibleProjects = [...byQuery].sort((a, b) => {
    if (sort === "progress") return b.progress - a.progress;
    if (sort === "name") return a.name.localeCompare(b.name, localeTagFor(language));
    return a.number.localeCompare(b.number, undefined, { numeric: true });
  });

  function changeStatus(id: string, next: ProjectStatus) {
    // When this action removes its own row, keep focus on the active filter.
    if (filter !== "all" && filter !== next) document.getElementById("project-filter-" + filter)?.focus();
    setProjectStatus(id, next);
  }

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
    setNewName("");
    setNewDescription("");
    setQuery("");
    setFilter("all");
  };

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

      <CatalogueDesk
        query={query}
        onQuery={setQuery}
        searchLabel={t("Hledat projekt")}
        placeholder={t("Hledat projekt…")}
        total={projects.length}
        shown={visibleProjects.length}
        filtered={Boolean(query) || filter !== "all"}
        onReset={() => { setQuery(""); setFilter("all"); }}
        addLabel={t("Přidat projekt")}
        sort={(
          <div className="catalogue-sort">
            <select className="nm-btn" value={sort} aria-label={t("Seřadit projekty")}
              onChange={event => setSort(event.target.value as SortKey)}>
              <option value="number">{t("Podle čísla")}</option>
              <option value="progress">{t("Podle pokroku")}</option>
              <option value="name">{t("Abecedně")}</option>
            </select>
            <CaretDown size={16} aria-hidden="true" />
          </div>
        )}
        editor={close => (
          <form className="catalogue-editor" onSubmit={event => {
            event.preventDefault();
            if (!newName.trim()) return;
            handleCreateProject();
            close();
          }}>
            <NeuInput label={t("Název nového projektu")} value={newName} onChange={setNewName} autoFocus />
            <NeuInput label={t("Popis nového projektu (nepovinné)")} value={newDescription} onChange={setNewDescription} />
            <div className="catalogue-submit">
              <NeuButton type="submit" variant="primary" icon={Plus} disabled={!newName.trim()}>
                {t("Vytvořit projekt")}
              </NeuButton>
              <NeuButton onClick={() => { setNewName(""); setNewDescription(""); close(); }}>
                {t("Zrušit")}
              </NeuButton>
            </div>
          </form>
        )}
        filters={(
          <div className="catalogue-filters" role="group" aria-label={t("Filtrovat projekty podle stavu")}>
            {filterPills.map(({ value, label }) => (
              <button key={value} type="button" id={"project-filter-" + value} className="field-filter"
                onClick={() => setFilter(value)} aria-pressed={filter === value}>
                {t(label)} <span className="tnum">{value === "all" ? matches.length : matches.filter(p => p.status === value).length}</span>
              </button>
            ))}
          </div>
        )}
      >
        {visibleProjects.length === 0 ? (
          <EmptyState text={t("Žádné projekty neodpovídají filtrům")} icon={FolderIcon} />
        ) : (
          <div className="catalogue-log">
            {visibleProjects.map(p => {
              const badge = statusBadge[p.status];
              const dot = priorityDot[p.priority];
              return (
                <NeuCard key={p.id} className="catalogue-project">
                  <div className="catalogue-copy">
                    <div className="catalogue-kind">
                      <span className="catalogue-number project-orbit">
                        <span>{p.number}</span>
                      </span>
                      <NeuBadge tone={badge.tone}>{t(badge.label)}</NeuBadge>
                      <span className="catalogue-priority">
                        <span className={`size-2 shrink-0 rounded-full ${dot.cls}`} aria-hidden="true" />
                        {t(dot.key)}
                      </span>
                    </div>
                    <h2 className="min-w-0 break-words">{p.name}</h2>
                    {p.description && <p className="break-words">{p.description}</p>}
                    {p.tags.length > 0 && (
                      <ul className="catalogue-tags">
                        {p.tags.map(tag => <li key={tag}>{tag}</li>)}
                      </ul>
                    )}
                    <div className="catalogue-links">
                      {p.links.length ? p.links.map(link => (
                        <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="max-w-full [overflow-wrap:anywhere]">
                          <ArrowSquareOut size={15} aria-hidden="true" />
                          {link.label}
                        </a>
                      )) : <span>{t("Žádné odkazy")}</span>}
                    </div>
                  </div>
                  <div className="catalogue-progress">
                    <div className="catalogue-adjust">
                      <span>{t("Pokrok")}</span>
                      <NeuButton size="sm" icon={Minus}
                        ariaLabel={t("Snížit pokrok projektu {name} o 10\u00A0%", { name: p.name })}
                        onClick={() => setProjectProgress(p.id, clamp(p.progress - 10))} />
                      <strong>{p.progress}&nbsp;%</strong>
                      <NeuButton size="sm" icon={Plus}
                        ariaLabel={t("Zvýšit pokrok projektu {name} o 10\u00A0%", { name: p.name })}
                        onClick={() => setProjectProgress(p.id, clamp(p.progress + 10))} />
                    </div>
                    <NeuProgress size="sm" value={p.progress} ariaLabel={t("Pokrok projektu {name}", { name: p.name })} />
                    <div className="catalogue-status" role="group" aria-label={p.name}>
                      <NeuButton size="sm" icon={PlayCircle}
                        onClick={() => changeStatus(p.id, "active")} disabled={p.status === "active"}>
                        {t("Aktivovat")}
                      </NeuButton>
                      <NeuButton size="sm" icon={CheckCircle}
                        onClick={() => changeStatus(p.id, "completed")} disabled={p.status === "completed"}>
                        {t("Dokončit")}
                      </NeuButton>
                      <NeuButton size="sm" icon={Lightning}
                        onClick={() => changeStatus(p.id, "paused")} disabled={p.status === "paused"}>
                        {t("Pozastavit")}
                      </NeuButton>
                    </div>
                  </div>
                </NeuCard>
              );
            })}
          </div>
        )}
      </CatalogueDesk>
    </div>
  );
}

export default memo(ProjectsPage);
