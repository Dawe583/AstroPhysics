/** Export poznámek do jednoho .md souboru. */
export function notesToMarkdown(notes: { title: string; content: string; date: string; tags: string[] }[]): string {
  const escContent = (c: string): string =>
    c.replace(/^\\/gm, "\\\\").replace(/^#/gm, "\\#").replace(/^---$/gm, "\\---");
  return notes
    .map((n) => `# ${n.title}\n\n> ${n.date}${n.tags.length ? " · tagy: " + n.tags.join(", ") : ""}\n\n${escContent(n.content)}\n`)
    .join("\n---\n\n");
}

/** Jednoduchý import: rozseká .md dle úrovní `# ` nadpisů. */
export function markdownToNotes(md: string): { title: string; content: string; date?: string; tags?: string[] }[] {
  const parts = md.split(/^#\s+/m).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return [{ title: "Import", content: md.trim() }];
  return parts.map((p) => {
    const nl = p.indexOf("\n");
    if (nl === -1) return { title: p.slice(0, 80), content: "" };
    const title = p.slice(0, nl).trim().slice(0, 120) || "Bez názvu";
    let body = p.slice(nl + 1).trim().replace(/\n---$/, "");
    let date: string | undefined;
    let tags: string[] | undefined;
    const meta = body.match(/^>\s*(\S+)(?:\s+·\s+tagy:\s*(.+?))?\s*(?:\n|$)/);
    if (meta) {
      date = meta[1];
      tags = meta[2] ? meta[2].split(/,\s*/).filter(Boolean) : [];
      body = body.slice(meta[0].length).trim();
    }
    const content = body.replace(/^\\#/gm, "#").replace(/^\\---$/gm, "---").replace(/^\\\\/gm, "\\");
    return { title, content, ...(date ? { date, tags } : {}) };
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
