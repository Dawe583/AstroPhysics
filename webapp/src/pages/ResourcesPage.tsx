import { memo, useMemo, useState } from "react";
import { CatalogueDesk } from "@/components/catalogue/CatalogueDesk";
import {
  BookIcon,
  NotePencilIcon,
  GraduationCapIcon,
  Database,
  Lightning,
  Globe,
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

function sourceHost(link?: string) {
  if (!link) return "";
  try {
    return new URL(link).hostname;
  } catch {
    return "";
  }
}

function ResourcesPage() {
  const resources = useDashboard((s) => s.resources);
  const addResource = useDashboard((s) => s.addResource);
  const deleteResource = useDashboard((s) => s.deleteResource);
  const { t } = useI18n();

  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [query, setQuery] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<Resource["kind"]>("book");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? resources.filter(r =>
      r.title.toLowerCase().includes(q) ||
      r.note?.toLowerCase().includes(q) ||
      sourceHost(r.url).toLowerCase().includes(q)
    ) : resources;
  }, [resources, query]);
  const filtered = kindFilter === "all" ? matches : matches.filter(r => r.kind === kindFilter);

  function resetFilters() {
    setQuery("");
    setKindFilter("all");
  }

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
    resetFilters();
  };

  return (
    <div>
      <SectionHeader level={1}
        eyebrow={t("KNIHOVNA")}
        title={t("Zdroje a literatura")}
        sub={t("Knihy, datasety, kurzy a nástroje pro každý projekt")}
        icon={BookIcon}
      />

      <CatalogueDesk
        query={query}
        onQuery={setQuery}
        searchLabel={t("Hledat zdroj")}
        placeholder={t("Hledat zdroj…")}
        total={resources.length}
        shown={filtered.length}
        filtered={Boolean(query) || kindFilter !== "all"}
        onReset={resetFilters}
        addLabel={t("Přidat nový zdroj")}
        editor={close => (
          <form className="catalogue-editor" onSubmit={event => {
            event.preventDefault();
            if (!title.trim()) return;
            handleSave();
            close();
          }}>
            <NeuInput autoFocus value={title} onChange={setTitle} label={t("Název zdroje")} />
            <label>
              <span>{t("Druh zdroje")}</span>
              <span className="catalogue-sort">
                <select className="nm-btn" value={kind}
                  onChange={e => setKind(e.target.value as Resource["kind"])}>
                  {tabs.map(({ key }) => key !== "all" && (
                    <option key={key} value={key}>{t(kindBadges[key].label)}</option>
                  ))}
                </select>
                <CaretDown size={16} aria-hidden="true" />
              </span>
            </label>
            <NeuInput value={url} onChange={setUrl}
              label={t("URL odkazu (nepovinné)")} placeholder="https://" />
            <NeuInput value={note} onChange={setNote} label={t("Poznámka (nepovinná)")} />
            <div className="catalogue-submit">
              <NeuButton type="submit" variant="primary" icon={FloppyDisk} disabled={!title.trim()}>
                {t("Uložit zdroj")}
              </NeuButton>
              <NeuButton onClick={() => {
                setTitle("");
                setUrl("");
                setKind("book");
                setNote("");
                close();
              }}>{t("Zrušit")}</NeuButton>
            </div>
          </form>
        )}
        filters={(
          <div className="catalogue-filters" role="group" aria-label={t("Filtrovat zdroje podle druhu")}>
            {tabs.map(({ key, label, icon: Icon }) => (
              <button key={key} type="button" onClick={() => setKindFilter(key)}
                aria-pressed={kindFilter === key} className="field-filter">
                <Icon size={16} aria-hidden="true" />
                {t(label)} <span className="tnum">{key === "all" ? matches.length : matches.filter(r => r.kind === key).length}</span>
              </button>
            ))}
          </div>
        )}
      >
        {filtered.length === 0 ? (
          <EmptyState icon={BookIcon} text={resources.length === 0
            ? t("Knihovna je prázdná. Přidej první zdroj.")
            : t("Žádné zdroje neodpovídají filtrům")} />
        ) : (
          <div className="catalogue-shelf">
            {filtered.map((r, index) => {
              const KindIcon = kindIcons[r.kind];
              const badge = kindBadges[r.kind];
              const host = sourceHost(r.url);
              return (
                <NeuCard key={r.id} className="catalogue-source">
                  <div className="catalogue-kind">
                    <KindIcon size={22} aria-hidden="true" />
                    <NeuBadge tone={badge.tone} dot={false}>{t(badge.label)}</NeuBadge>
                  </div>
                  <div className="catalogue-copy">
                    <h2 tabIndex={-1}>{r.title}</h2>
                    {r.note && <p>{r.note}</p>}
                    {host && <span className="catalogue-site">{host}</span>}
                  </div>
                  <div className="reference-actions">
                    {r.url ? (
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="atlas-action">
                        <ArrowSquareOut size={15} aria-hidden="true" />
                        {t("Otevřít zdroj")}<span className="sr-only">: {r.title}</span>
                      </a>
                    ) : (
                      <span className="text-sm text-[var(--nm-muted)]">{t("Bez odkazu")}</span>
                    )}
                    <button type="button" title={t("Odebrat")}
                      aria-label={t("Odebrat zdroj {title}", { title: r.title })}
                      onClick={event => {
                        if (!window.confirm(t("Odebrat zdroj?"))) return;
                        const scope = event.currentTarget.closest(".catalogue");
                        const rows = scope?.querySelectorAll<HTMLElement>(".catalogue-source h2");
                        const fallback = resources.length === 1
                          ? '.catalogue-add[aria-expanded="false"], .catalogue-editor input'
                          : ".catalogue-clear";
                        const next = rows?.[index + 1] ?? rows?.[index - 1]
                          ?? scope?.querySelector<HTMLElement>(fallback) ?? scope?.querySelector("input");
                        deleteResource(r.id);
                        next?.focus();
                      }}
                      className="reference-delete">
                      <Trash size={17} aria-hidden="true" />
                    </button>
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

export default memo(ResourcesPage);
