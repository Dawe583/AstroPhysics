import raw from "@/data/paper-catalog.json";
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
  url: string | null;
  contested?: boolean;
}

export const PAPER_CATALOG: PaperCatalogEntry[] = raw as PaperCatalogEntry[];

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

export function filterCatalog(
  entries: PaperCatalogEntry[],
  query: string,
  topic: string | null,
): PaperCatalogEntry[] {
  const needle = fold(query.trim());
  return entries.filter((entry) => {
    if (topic && !entry.topics.includes(topic)) return false;
    if (!needle) return true;
    const haystack = `${entry.title} ${entry.authors.join(" ")} ${entry.annotation} ${entry.topics.join(" ")}`;
    return fold(haystack).includes(needle);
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
    url: entry.url ?? undefined,
    contested: entry.contested ?? undefined,
    status: "to-read",
    rating: 0,
  };
}
