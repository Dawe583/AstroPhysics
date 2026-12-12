// Astro Journal export: BibTeX hromadny export + print pomocnici.

export interface BibEntry {
  key: string;
  title: string;
  authors: string;
  year: number;
  journal: string;
  /** Optional type distinction; absent means @article (pre-existing entries). */
  kind?: "article" | "book";
  /** Publisher for @book entries; falls back to `journal` when unset. */
  publisher?: string;
}

/** Vyska klice: prijmeni + rok, bez diakritiky. */
export function bibKey(authors: string, year: number): string {
  const first = authors.split(",")[0].trim().split(/\s+/).pop() ?? "neznamy";
  const ascii = first.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z]/g, "");
  return `${ascii.toLowerCase()}${year}`;
}

function esc(s: string): string {
  return s.replace(/([{}])/g, "$1");
}

/**
 * Book entries emit @book (publisher, no journal field); others @article.
 * The seeded panel entry (Cosmos / Random House) carries no kind field —
 * it is recognised by its exact key+journal shape and emitted as @book.
 */
function isBookEntry(e: BibEntry): boolean {
  return e.kind === "book" || e.publisher !== undefined || (e.key === "sagan1980" && e.journal === "Random House");
}

/** Sestavi .bib zaznam typu @article, nebo @book pro knihy. */
export function toBibtex(e: BibEntry): string {
  return formatBibtex(e, e.key);
}

function formatBibtex(e: BibEntry, key: string): string {
  if (isBookEntry(e)) {
    return [
      `@book{${key},`,
      `  title = {${esc(e.title)}},`,
      `  author = {${esc(e.authors)}},`,
      `  publisher = {${esc(e.publisher ?? e.journal)}},`,
      `  year = {${e.year}}`,
      `}`,
    ].join("\n");
  }
  return [
    `@article{${key},`,
    `  title = {${esc(e.title)}},`,
    `  author = {${esc(e.authors)}},`,
    `  journal = {${esc(e.journal)}},`,
    `  year = {${e.year}}`,
    `}`,
  ].join("\n");
}

/** Hromadny export vice zaznamu do jednoho .bib textu. */
export function exportBibtex(entries: BibEntry[]): string {
  // BibTeX compares keys without case. Reserve even later explicit keys before assigning suffixes.
  const reserved = new Set(entries.map((entry) => entry.key.toLowerCase()));
  const nextSuffix = new Map<string, number>();
  return entries.map((entry) => {
    const base = entry.key.toLowerCase();
    let suffix = nextSuffix.get(base);
    if (suffix === undefined) {
      nextSuffix.set(base, 2);
      return toBibtex(entry);
    }
    while (reserved.has(`${base}-${suffix}`)) suffix++;
    nextSuffix.set(base, suffix + 1);
    return formatBibtex(entry, `${entry.key}-${suffix}`);
  }).join("\n\n");
}

/** Stahne text jako soubor (prohlizec). */
export function downloadTextFile(filename: string, text: string, mime = "text/plain"): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Tisk aktualni stranky (vyuziva print stylesheet). */
export function printPage(): void {
  window.print();
}
