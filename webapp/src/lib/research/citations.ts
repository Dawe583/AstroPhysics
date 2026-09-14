import type { LibraryItem } from "./types";

function bibKey(i: LibraryItem): string {
  const last = i.authors.split(",")[0]?.trim().split(/\s+/).pop()?.toLowerCase().replace(/[^a-z]+/g, "") || "anon";
  return `${last}${i.year || "nodate"}`;
}

export function toBibTeX(i: LibraryItem): string {
  const key = bibKey(i);
  const entry = i.kind === "book" ? "book" : "article";
  const lines = [
    `@${entry}{${key},`,
    `  title = {${i.title}},`,
    `  author = {${i.authors}},`,
    i.year ? `  year = {${i.year}},` : "",
    i.doi ? `  doi = {${i.doi}},` : "",
    i.arxiv ? `  eprint = {${i.arxiv}},\n  archivePrefix = {arXiv},` : "",
    i.url ? `  url = {${i.url}},` : "",
    "}",
  ].filter(Boolean);
  return lines.join("\n");
}

export function citationPlain(i: LibraryItem): string {
  return `${i.authors} (${i.year || "b.r."}). ${i.title}.`;
}
