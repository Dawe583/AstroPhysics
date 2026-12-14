import { memo, useMemo, useState } from "react";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, NeuInput, NeuBadge, EmptyState } from "@/components/ui";
import { MathText } from "@/components/ui/MathText";
import { MagnifyingGlass, ArrowSquareOut } from "@/lib/icons";
import { useI18n } from "@/lib/i18n/store";
import { pluralWord } from "@/lib/utils";
import {
  type PaperCatalogEntry,
  PAPER_CATALOG,
  CATALOG_TOPICS,
  catalogEntryKey,
  filterCatalog,
  toLibraryItem,
} from "@/lib/research/catalog";

function paperSources(entry: PaperCatalogEntry) {
  const links: { href: string; kind?: "DOI" | "arXiv"; id?: string }[] = [];
  if (entry.doi) links.push({ href: `https://doi.org/${entry.doi}`, kind: "DOI", id: entry.doi });
  if (entry.arxiv) links.push({ href: `https://arxiv.org/abs/${entry.arxiv}`, kind: "arXiv", id: entry.arxiv });
  if (entry.url && !links.some(link => link.href === entry.url)) links.push({ href: entry.url });
  return links;
}

function CatalogPanelInner() {
  const { t } = useI18n();
  const language = useI18n((s) => s.language);
  const library = useDashboard((s) => s.library);
  const addLibraryItem = useDashboard((s) => s.addLibraryItem);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);

  const shown = useMemo(() => filterCatalog(PAPER_CATALOG, query, topic), [query, topic]);
  const inLibrary = useMemo(() => new Set(library.map((item) => item.id)), [library]);
  const hasActiveFilter = query !== "" || topic !== null;
  const resetFilters = () => {
    setQuery("");
    setTopic(null);
    document.getElementById("catalog-search")?.focus();
  };
  const countWord = pluralWord(language, PAPER_CATALOG.length, language === "en" ? { one: "publication", other: "publications" } : { one: "publikace", few: "publikace", other: "publikací" });

  return (
    <div className="space-y-4">
      <h2 className="sr-only">{t("Katalog publikací")}</h2>
      <NeuCard variant="raised-lg" className="p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[220px] flex-1">
            <NeuInput
              id="catalog-search"
              label={t("Hledat v katalogu publikací")}
              value={query}
              onChange={setQuery}
              placeholder={t("Hledat v katalogu publikací…")}
              icon={MagnifyingGlass}
            />
          </div>
          <p role="status" aria-atomic="true" className="text-xs text-[var(--nm-muted)]">
            {t("{shown} z {total} {word}", { shown: String(shown.length), total: String(PAPER_CATALOG.length), word: countWord })}
          </p>
          <NeuButton size="sm" variant="ghost" disabled={!hasActiveFilter} onClick={resetFilters}>
            {t("Vymazat filtr")}
          </NeuButton>
        </div>
        <p className="mt-2 text-xs text-[var(--nm-muted)]">{t("Anotace je redakční shrnutí v češtině, ne abstrakt článku.")}</p>
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={t("Téma")}>
          <NeuButton size="sm" variant={topic === null ? "primary" : "default"} aria-pressed={topic === null} onClick={() => setTopic(null)}>
            {t("Vše")}
          </NeuButton>
          {CATALOG_TOPICS.map((t) => (
            <NeuButton
              key={t}
              size="sm"
              variant={topic === t ? "primary" : "default"}
              aria-pressed={topic === t}
              onClick={() => setTopic(topic === t ? null : t)}
            >
              {t}
            </NeuButton>
          ))}
        </div>
      </NeuCard>

      {shown.length === 0 ? (
        <EmptyState
          text={t("Nic nenalezeno. Zkus jiný výraz nebo téma.")}
          action={
            <NeuButton size="sm" onClick={resetFilters}>
              {t("Vymazat filtr")}
            </NeuButton>
          }
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {shown.map((entry) => {
            const key = catalogEntryKey(entry);
            const added = inLibrary.has(key);
            const sources = paperSources(entry);
            const sourceName = t("Zdroj: {title}", { title: entry.title });
            return (
              <li key={key} className="min-w-0">
                <NeuCard variant="raised-lg" className="flex h-full flex-col gap-2 p-4 max-sm:px-(--sp-4)">
                  <h3 className="text-sm font-semibold leading-snug text-[var(--nm-text)]">{entry.title}</h3>
                  <p className="text-xs text-[var(--nm-muted)]">
                    {entry.authors.join(", ")} · <time className="tnum" dateTime={String(entry.year)}>{entry.year}</time>
                  </p>
                  {sources.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 border-b border-[var(--hairline)]">
                      {sources.map(({ href, kind, id }) => (
                        <a
                          key={href}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={kind ? `${kind} ${id} · ${sourceName}` : sourceName}
                          className="group inline-flex min-h-[44px] min-w-0 max-w-full items-center gap-1 py-1 pr-[2px] text-xs text-[var(--nm-accent)]"
                        >
                          <span className="min-w-0 [overflow-wrap:anywhere]">
                            <span className="font-semibold">{kind ?? t("Zdroj")}</span>
                            {id && <> <span className="mono underline underline-offset-2">{id}</span></>}
                          </span>
                          <ArrowSquareOut size={17} aria-hidden="true" className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-[2px] motion-safe:group-hover:-translate-y-[2px]" />
                        </a>
                      ))}
                    </div>
                  )}
                  <div className="text-sm leading-relaxed text-[var(--nm-muted)]">
                    {entry.annotationTex ? <MathText text={entry.annotationTex} /> : entry.annotation}
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                    {entry.contested && <NeuBadge tone="orange">{t("sporné")}</NeuBadge>}
                    {entry.topics.slice(0, 2).map((t) => (
                      <NeuBadge key={t} tone="blue">{t}</NeuBadge>
                    ))}
                    <NeuButton
                      size="sm"
                      variant={added ? "ghost" : "default"}
                      disabled={added}
                      ariaLabel={added ? t("V knihovně: {title}", { title: entry.title }) : t("Přidat do knihovny: {title}", { title: entry.title })}
                      onClick={() => addLibraryItem(toLibraryItem(entry))}
                    >
                      {added ? t("V knihovně") : t("Přidat do knihovny")}
                    </NeuButton>
                  </div>
                </NeuCard>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default memo(CatalogPanelInner);
