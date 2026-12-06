/** Markdown-lite + LaTeX-lite -> bezpečné HTML (bez závislostí). */
import { renderToString } from "katex";
import "katex/dist/katex.min.css";
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const unescapeHtml = (s: string): string =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

const MARK = "\u0000";

function renderTex(source: string, tex: string, display: boolean): string {
  try {
    const rendered = renderToString(unescapeHtml(tex), { displayMode: display, output: "htmlAndMathml", throwOnError: true, strict: "warn", trust: false });
    return display
      ? `<div class="kh-tex-block" role="region" tabindex="0" aria-label="Posouvatelný matematický vzorec">${rendered}</div>`
      : rendered;
  } catch {
    return `<span class="kh-tex-fallback">${source}</span>`;
  }
}

function inlineMd(s: string): string {
  // s je už escapované; code span chráníme placeholdery
  const codes: string[] = [];
  s = s.replace(/`([^`]+)`/g, (_m, c) => {
    codes.push(`<code class="kh-code">${c}</code>`);
    return `${MARK}KHC${codes.length - 1}${MARK}`;
  });
  // $ uvnitř URL markdown odkazu nesmí sežrat math regex; maskujeme jen href.
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_m, label, href) => `[${label}](${String(href).replace(/\$/g, `${MARK}KHD${MARK}`)})`);
  s = s.replace(/\$\$([^$]+)\$\$/g, (source, tex) => renderTex(source, tex, true));
  s = s.replace(/\$([^$\n]+)\$/g, (source, tex) => renderTex(source, tex, false));
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|\W)\*([^\n*]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="kh-link">$1</a>');
  s = s.replace(new RegExp(`${MARK}KHD${MARK}`, "g"), "$");
  s = s.replace(new RegExp(`${MARK}KHC(\\d+)${MARK}`, "g"), (_m, i) => codes[Number(i)] ?? "");
  return s;
}

export function renderMarkdownLite(md: string): string {
  const lines = escapeHtml(md).split("\n");
  let html = "";
  let inList = false;
  for (const line of lines) {
    const t = line.trim();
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
  }
  if (inList) html += "</ul>";
  return html || '<p class="kh-p">—</p>';
}

/** Export poznámek do jednoho .md souboru. */
export function notesToMarkdown(notes: { title: string; content: string; date: string; tags: string[] }[]): string {
  return notes
    .map((n) => `# ${n.title}\n\n> ${n.date}${n.tags.length ? " · tagy: " + n.tags.join(", ") : ""}\n\n${n.content}\n`)
    .join("\n---\n\n");
}

/** Jednoduchý import: rozseká .md dle úrovní `# ` nadpisů. */
export function markdownToNotes(md: string): { title: string; content: string }[] {
  const parts = md.split(/^#\s+/m).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return [{ title: "Import", content: md.trim() }];
  return parts.map((p) => {
    const nl = p.indexOf("\n");
    if (nl === -1) return { title: p.slice(0, 80), content: "" };
    return { title: p.slice(0, nl).trim().slice(0, 120) || "Bez názvu", content: p.slice(nl + 1).trim() };
  });
}
