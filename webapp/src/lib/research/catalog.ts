import raw from "@/data/paper-catalog.json";
import { safeWebUrl } from "@/lib/utils";
import type { LibraryItem } from "./types";

export interface PaperCatalogEntry {
  arxiv: string | null;
  doi: string | null;
  title: string;
  authors: string[];
  year: number;
  primaryCategory: string | null;
  topics: string[];
  annotation: string;
  /** Optional typeset version; annotation remains the plain-text search source. */
  annotationTex?: string;
  url: string | null;
  contested?: boolean;
}

export const PAPER_CATALOG: PaperCatalogEntry[] = (raw as PaperCatalogEntry[]).map((entry) => ({
  ...entry,
  url: safeWebUrl(entry.url),
}));

const topicCounts = new Map<string, number>();
for (const entry of PAPER_CATALOG) {
  for (const topic of entry.topics) topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1);
}

export const CATALOG_TOPICS: string[] = [...topicCounts.entries()]
  .filter(([, count]) => count >= 8)
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .map(([topic]) => topic);

const fold = (value: string): string =>
  value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

const SEARCH_INDEX: string[] = PAPER_CATALOG.map((entry) =>
  fold(
    `${entry.title} ${entry.authors.join(" ")} ${entry.annotation} ${entry.topics.join(" ")} ${entry.arxiv ?? ""} ${entry.doi ?? ""} ${entry.year}`,
  ),
);

export function filterCatalog(
  entries: PaperCatalogEntry[],
  query: string,
  topic: string | null,
): PaperCatalogEntry[] {
  const needle = fold(query.trim());
  const indexed = entries === PAPER_CATALOG ? SEARCH_INDEX : null;
  return entries.filter((entry, i) => {
    if (topic && !entry.topics.includes(topic)) return false;
    if (!needle) return true;
    const haystack =
      indexed !== null
        ? indexed[i]
        : fold(`${entry.title} ${entry.authors.join(" ")} ${entry.annotation} ${entry.topics.join(" ")} ${entry.arxiv ?? ""} ${entry.doi ?? ""} ${entry.year}`);
    return haystack.includes(needle);
  });
}

export function catalogEntryKey(entry: PaperCatalogEntry): string {
  return `catalog:${entry.arxiv ?? entry.doi ?? entry.title}`;
}

export function toLibraryItem(entry: PaperCatalogEntry): LibraryItem {
  return {
    id: catalogEntryKey(entry),
    title: entry.title,
    authors: entry.authors.join(", "),
    year: String(entry.year),
    kind: "paper",
    doi: entry.doi ?? undefined,
    arxiv: entry.arxiv ?? undefined,
    url: safeWebUrl(entry.url) ?? undefined,
    contested: entry.contested ?? undefined,
    status: "to-read",
    rating: 0,
  };
}
