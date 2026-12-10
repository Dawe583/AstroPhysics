/** Markdown-lite + LaTeX-lite -> bezpečné HTML (bez závislostí). */
import { renderToString } from "katex";
import "katex/dist/katex.min.css";
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const unescapeHtml = (s: string): string =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

function renderTex(source: string, tex: string, display: boolean): string {
  try {
    const rendered = renderToString(unescapeHtml(tex), { displayMode: display, output: "htmlAndMathml", throwOnError: true, strict: "warn", trust: false });
    return display
      ? `<span class="kh-tex-block" role="region" tabindex="0" aria-label="Posouvatelný matematický vzorec">${rendered}</span>`
      : rendered;
  } catch {
    return `<span class="kh-tex-fallback">${source}</span>`;
  }
}

function inlineMd(s: string): string {
  // s je už escapované; code span i math chráníme placeholdery
  let mark = "\u0000KH\u0000";
  for (let n = 0; s.includes(mark); n++) mark = `\u0000KH${n}\u0000`;
  const codes: string[] = [];
  const codeTexts: string[] = [];
  s = s.replace(/`([^`]+)`/g, (_m, c) => {
    codes.push(`<code class="kh-code">${c}</code>`);
    codeTexts.push(c);
    return `${mark}KHC${codes.length - 1}${mark}`;
  });
  // $ uvnitř URL markdown odkazu nesmí sežrat math regex; maskujeme jen href.
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_m, label, href) => `[${label}](${String(href).replace(/\$/g, `${mark}KHD${mark}`)})`);
  const maths: string[] = [];
  const maskMath = (source: string, tex: string, display: boolean): string => {
    maths.push(renderTex(source, tex, display));
    return `${mark}KHM${maths.length - 1}${mark}`;
  };
  s = s.replace(/\$\$([^$]+)\$\$/g, (source, tex) => maskMath(source, tex, true));
  s = s.replace(/\\\[([\s\S]+?)\\\]/g, (source, tex) => maskMath(source, tex, true));
  s = s.replace(/\\\(([^\n]+?)\\\)/g, (source, tex) => maskMath(source, tex, false));
  s = s.replace(/(?<!\\)\$([^$\n]+)(?<!\\)\$/g, (source, tex) => /[\\_^=<>+*/−×≈≤≥∝∫√ΔΣΩΛρμλσπγθδ]/.test(tex) ? maskMath(source, tex, false) : source);
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|\W)\*([^\n*]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="kh-link">$1</a>');
  s = s.replace(new RegExp(`${mark}KHD${mark}`, "g"), "$");
  s = s.replace(/href="([^"]*)"/g, (_m, href) =>
    `href="${href.replace(new RegExp(`${mark}KHC(\\d+)${mark}`, "g"), (_t: string, i: string) => codeTexts[Number(i)] ?? _t)}"`);
  s = s.replace(new RegExp(`${mark}KHC(\\d+)${mark}`, "g"), (_m, i) => codes[Number(i)] ?? "");
  s = s.replace(new RegExp(`${mark}KHM(\\d+)${mark}`, "g"), (_m, i) => maths[Number(i)] ?? "");
  s = s.replace(/\\\$/g, "$");
  return s;
}

export function renderMarkdownLite(md: string): string {
  const lines = escapeHtml(md).split("\n");
  let html = "";
  let inList = false;
  for (let lineIndex = 0; lineIndex < lines.length;) {
    const line = lines[lineIndex];
    const t = line.trim();
    const openDelimiter = t === "$$" ? "$$" : t === "\\[" ? "\\[" : null;
    if (openDelimiter) {
      const closeDelimiter = openDelimiter === "$$" ? "$$" : "\\]";
      const body: string[] = [];
      let endIndex = lineIndex + 1;
      while (endIndex < lines.length && lines[endIndex].trim() !== closeDelimiter) {
        body.push(lines[endIndex]);
        endIndex++;
      }
      if (endIndex < lines.length) {
        if (inList) { html += "</ul>"; inList = false; }
        const tex = body.join("\n");
        html += renderTex(openDelimiter + tex + closeDelimiter, tex, true);
        lineIndex = endIndex + 1;
        continue;
      }
    }
    if (t.startsWith("$$") && t.endsWith("$$") && t.length > 4) {
      if (inList) { html += "</ul>"; inList = false; }
      const tex = t.slice(2, -2).trim();
      html += renderTex(t, tex, true);
      lineIndex++;
      continue;
    }
    if (t.startsWith("\\[") && t.endsWith("\\]")) {
      if (inList) { html += "</ul>"; inList = false; }
      const tex = t.slice(2, -2).trim();
      html += renderTex(t, tex, true);
      lineIndex++;
      continue;
    }
    if (/^#{1,3}\s/.test(t)) {
      if (inList) { html += "</ul>"; inList = false; }
      const level = t.startsWith("### ") ? 3 : t.startsWith("## ") ? 2 : 1;
      const cls = level === 1 ? "kh-h1" : level === 2 ? "kh-h2" : "kh-h3";
      html += `<h${level} class="${cls}">${inlineMd(t.replace(/^#{1,3}\s/, ""))}</h${level}>`;
    } else if (/^[-*]\s+/.test(t)) {
      if (!inList) { html += '<ul class="kh-ul">'; inList = true; }
      html += `<li>${inlineMd(t.replace(/^[-*]\s+/, ""))}</li>`;
    } else if (t === "") {
      if (inList) { html += "</ul>"; inList = false; }
      html += "";
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<p class="kh-p">${inlineMd(line)}</p>`;
    }
    lineIndex++;
  }
  if (inList) html += "</ul>";
  return html || '<p class="kh-p">—</p>';
}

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
