import { memo, useMemo, useState } from "react";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, NeuInput, NeuBadge } from "@/components/ui";
import { MathText } from "@/components/ui/MathText";
import { MagnifyingGlass, ArrowSquareOut } from "@/lib/icons";
import { useI18n } from "@/lib/i18n/store";
import {
  PAPER_CATALOG,
  CATALOG_TOPICS,
  catalogEntryKey,
  filterCatalog,
  toLibraryItem,
} from "@/lib/research/catalog";

function CatalogPanelInner() {
  const { t } = useI18n();
  const library = useDashboard((s) => s.library);
  const addLibraryItem = useDashboard((s) => s.addLibraryItem);
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);

  const shown = useMemo(() => filterCatalog(PAPER_CATALOG, query, topic), [query, topic]);
  const inLibrary = useMemo(() => new Set(library.map((item) => item.id)), [library]);

  return (
    <div className="space-y-4">
      <h2 className="sr-only">{t("Katalog publikací")}</h2>
      <NeuCard variant="raised-lg" className="p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[220px] flex-1">
            <NeuInput
              value={query}
              onChange={setQuery}
              placeholder={t("Hledat v katalogu publikací…")}
              icon={MagnifyingGlass}
              ariaLabel={t("Hledat v katalogu publikací")}
            />
          </div>
          <p role="status" className="text-xs text-[var(--nm-muted)]">
            {t("{shown} z {total} publikací", { shown: String(shown.length), total: String(PAPER_CATALOG.length) })}
          </p>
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
        <p className="px-1 text-sm text-[var(--nm-muted)]">{t("Nic nenalezeno. Zkus jiný výraz nebo téma.")}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {shown.map((entry) => {
            const key = catalogEntryKey(entry);
            const added = inLibrary.has(key);
            return (
              <li key={key} className="min-w-0">
                <NeuCard variant="raised-lg" className="flex h-full flex-col gap-2 p-4">
                  <h3 className="text-sm font-semibold leading-snug text-[var(--nm-text)]">{entry.title}</h3>
                  <p className="text-xs text-[var(--nm-muted)]">
                    {entry.authors.join(", ")} · {entry.year}
                  </p>
                  <div className="text-sm leading-relaxed text-[var(--nm-muted)]">
                    {entry.annotationTex ? <MathText text={entry.annotationTex} /> : entry.annotation}
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                    {entry.contested && <NeuBadge tone="orange">{t("sporné")}</NeuBadge>}
                    {entry.arxiv && <NeuBadge tone="neutral">{entry.arxiv}</NeuBadge>}
                    {entry.topics.slice(0, 2).map((t) => (
                      <NeuBadge key={t} tone="blue">{t}</NeuBadge>
                    ))}
                    {entry.url && (
                      <a
                        className="obs-link inline-flex items-center gap-1 text-xs"
                        href={entry.url} aria-label={t("Zdroj: {title}", { title: entry.title })}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t("Zdroj")} <ArrowSquareOut size={12} aria-hidden="true" />
                      </a>
                    )}
                    <NeuButton
                      size="sm"
                      variant={added ? "ghost" : "default"}
                      disabled={added}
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
