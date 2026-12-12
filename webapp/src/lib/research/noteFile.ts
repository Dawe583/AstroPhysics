/** Export poznámek do jednoho .md souboru. */
export function notesToMarkdown(notes: { title: string; content: string; date: string; tags: string[] }[]): string {
  const escContent = (c: string): string =>
    c.replace(/^\\/gm, "\\\\").replace(/^#/gm, "\\#").replace(/^---$/gm, "\\---");
  return notes
    .map((n) => `# ${n.title}\n\n> ${n.date}${n.tags.length ? " · tagy: " + n.tags.join(", ") : ""}\n\n${escContent(n.content)}\n`)
    .join("\n---\n\n");
}

// Date.parse accepts bare numbers and rolls 29 February into March in non-leap years.
function isNoteDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}(?:T\S+)?$/.test(value) || !Number.isFinite(Date.parse(value))) return false;
  const day = value.slice(0, 10);
  return new Date(day).toISOString().slice(0, 10) === day;
}

/** Jednoduchý import: rozseká .md dle úrovní `# ` nadpisů. */
export function markdownToNotes(md: string): { title: string; content: string; date?: string; tags?: string[] }[] {
  const parts = md.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split(/^#[ \t]+/m);
  return parts.flatMap((part, index) => {
    const text = part.trim();
    if (!text) return [];
    // The first fragment has no heading. Its title is only a preview, not a replacement for the text.
    if (index === 0) return [{ title: text.match(/^.{1,80}/u)?.[0] ?? "Import", content: text }];

    const nl = text.indexOf("\n");
    if (nl === -1) return [{ title: text, content: "" }];
    const title = text.slice(0, nl).trim();
    const body = text.slice(nl + 1).trim();
    const header = body.split("\n", 1)[0];
    const meta = header.match(/^>\s+(\S+)(?:\s+·\s+tagy:\s+(.+))?$/);
    if (!meta || !isNoteDate(meta[1])) return [{ title, content: body }];

    const tags = meta[2] ? meta[2].split(/,\s*/).filter(Boolean) : [];
    const raw = body.slice(header.length);
    const content = (index < parts.length - 1 ? raw.replace(/\n---$/, "") : raw)
      .trim().replace(/^\\#/gm, "#").replace(/^\\---$/gm, "---").replace(/^\\\\/gm, "\\");
    return [{ title, content, date: meta[1], tags }];
  });
}

export function downloadTextFile(filename: string, text: string): void {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function exportNotes(filename: string, notes: { title: string; content: string; date: string; tags: string[] }[]): void {
  downloadTextFile(filename, notesToMarkdown(notes));
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ""));
    r.onerror = () => reject(r.error);
    r.readAsText(file);
  });
}
