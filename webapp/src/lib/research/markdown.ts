import { renderToString } from "katex";

/** Markdown-lite + LaTeX-lite -> bezpečné HTML. */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderMath(tex: string, display: boolean): string {
  try {
    const rendered = renderToString(tex, {
      displayMode: display,
      output: "htmlAndMathml",
      throwOnError: true,
      strict: "warn",
      trust: false,
    });
    if (!display) return rendered;
    return `<span class="kh-math-region" role="region" aria-label="Posouvatelný matematický vzorec" tabindex="0" data-local-scroll="true">${rendered}</span>`;
  } catch {
    const delimiter = display ? "$$" : "$";
    const fallback = `<span class="kh-tex-fallback${display ? " kh-tex-block" : ""}">${delimiter}${escapeHtml(tex)}${delimiter}</span>`;
    return display
      ? `<span class="kh-math-region" role="region" aria-label="Posouvatelný matematický vzorec" tabindex="0" data-local-scroll="true">${fallback}</span>`
      : fallback;
  }
}

function safeHttpsHref(raw: string): string | null {
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? escapeHtml(raw) : null;
  } catch {
    return null;
  }
}

function inlineMd(source: string): string {
  // Internal tokens use a prefix absent from the input, so literal placeholder-like text cannot collide.
  let prefix = "\u{E000}KH";
  while (source.includes(prefix)) prefix += "_";
  const fragments: string[] = [];
  const protect = (html: string) => {
    const token = `${prefix}${fragments.length}\u{E001}`;
    fragments.push(html);
    return token;
  };

  // Protect complete links first. Their destinations stay opaque to code/math parsing.
  let text = source.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (match, label: string, href: string) => {
    const safeHref = safeHttpsHref(href);
    if (!safeHref) return match;
    return protect(`<a href="${safeHref}" target="_blank" rel="noopener noreferrer" class="kh-link">${inlineMd(label)}</a>`);
  });
  text = text.replace(/`([^`]+)`/g, (_match, code: string) => protect(`<code class="kh-code">${escapeHtml(code)}</code>`));
  text = text.replace(/\$\$([^$]+)\$\$/g, (_match, tex: string) => protect(renderMath(tex, true)));
  text = text.replace(/\$([^$\n]+)\$/g, (_match, tex: string) => protect(renderMath(tex, false)));

  // Escape every ordinary character before adding the small supported Markdown surface.
  text = escapeHtml(text);
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/(^|\W)\*([^\n*]+)\*/g, "$1<em>$2</em>");
  fragments.forEach((html, index) => {
    text = text.replace(`${prefix}${index}\u{E001}`, html);
  });
  return text;
}

export function renderMarkdownLite(md: string): string {
  const lines = md.split("\n");
  let html = "";
  let inList = false;
  for (const line of lines) {
    const t = line.trim();
    if (/^#{1,3}\s/.test(t)) {
      if (inList) { html += "</ul>"; inList = false; }
      const level = t.startsWith("### ") ? 3 : t.startsWith("## ") ? 2 : 1;
      const cls = level === 1 ? "kh-h1" : level === 2 ? "kh-h2" : "kh-h3";
      html += `<div class="${cls}">${inlineMd(t.replace(/^#{1,3}\s/, ""))}</div>`;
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
