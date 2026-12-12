/** Markdown-lite + LaTeX-lite -> bezpečné HTML. KaTeX (JS+CSS) se načítá dynamicky přes sdílený loader z lib/viz/katexLoader — žádný statický import. */
import type { Language } from "@/lib/i18n/types";
import { loadKatex } from "@/lib/viz/katexLoader";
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

async function renderTex(source: string, tex: string, display: boolean, language: Language): Promise<string> {
  try {
    const renderToString = await loadKatex();
    const rendered = renderToString(unescapeHtml(tex), { displayMode: display, output: "htmlAndMathml", throwOnError: true, strict: "warn", trust: false });
    const scrollLabel = language === "en" ? "Scrollable math formula" : "Posouvatelný matematický vzorec";
    return display
      ? `<span class="kh-tex-block" role="region" tabindex="0" aria-label="${scrollLabel}">${rendered}</span>`
      : rendered;
  } catch {
    return `<span class="kh-tex-fallback">${source}</span>`;
  }
}

async function inlineMd(s: string, language: Language): Promise<string> {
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
  const maths: Promise<string>[] = [];
  const maskMath = (source: string, tex: string, display: boolean): string => {
    maths.push(renderTex(source, tex, display, language));
    return `${mark}KHM${maths.length - 1}${mark}`;
  };
  s = s.replace(/\$\$([^$]+)\$\$/g, (source, tex) => maskMath(source, tex, true));
  s = s.replace(/\\\[([\s\S]+?)\\\]/g, (source, tex) => maskMath(source, tex, true));
  s = s.replace(/\\\(([^\n]+?)\\\)/g, (source, tex) => maskMath(source, tex, false));
  s = s.replace(/(?<!\\)\$([^$\n]+)(?<!\\)\$/g, (source, tex) => {
    // The source has already been HTML-escaped. Inspect decoded TeX syntax,
    // while retaining the escaped source for safe rendering below.
    const decodedTex = unescapeHtml(tex);
    const hasMathSyntax = /[\\_^=<>+*/−×≈≤≥∝∫√ΔΣΩΛρμλσπγθδ]/.test(decodedTex);
    const isSingleLatinVariable = /^[A-Za-z]$/.test(decodedTex.trim());
    return hasMathSyntax || isSingleLatinVariable ? maskMath(source, tex, false) : source;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|\W)\*([^\n*]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="kh-link">$1</a>');
  s = s.replace(new RegExp(`${mark}KHD${mark}`, "g"), "$");
  s = s.replace(/href="([^"]*)"/g, (_m, href) =>
    `href="${href.replace(new RegExp(`${mark}KHC(\\d+)${mark}`, "g"), (_t: string, i: string) => codeTexts[Number(i)] ?? _t)}"`);
  s = s.replace(new RegExp(`${mark}KHC(\\d+)${mark}`, "g"), (_m, i) => codes[Number(i)] ?? "");
  const renderedMaths = await Promise.all(maths);
  s = s.replace(new RegExp(`${mark}KHM(\\d+)${mark}`, "g"), (_m, i) => renderedMaths[Number(i)] ?? "");
  s = s.replace(/\\\$/g, "$");
  return s;
}

export async function renderMarkdownLite(
  md: string,
  { language = "cs", headingOffset = 0 }: { language?: Language; headingOffset?: 0 | 2 } = {},
): Promise<string> {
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
        html += await renderTex(openDelimiter + tex + closeDelimiter, tex, true, language);
        lineIndex = endIndex + 1;
        continue;
      }
    }
    if (t.startsWith("$$") && t.endsWith("$$") && t.length > 4) {
      if (inList) { html += "</ul>"; inList = false; }
      const tex = t.slice(2, -2).trim();
      html += await renderTex(t, tex, true, language);
      lineIndex++;
      continue;
    }
    if (t.startsWith("\\[") && t.endsWith("\\]")) {
      if (inList) { html += "</ul>"; inList = false; }
      const tex = t.slice(2, -2).trim();
      html += await renderTex(t, tex, true, language);
      lineIndex++;
      continue;
    }
    if (/^#{1,3}\s/.test(t)) {
      if (inList) { html += "</ul>"; inList = false; }
      const level = t.startsWith("### ") ? 3 : t.startsWith("## ") ? 2 : 1;
      const cls = level === 1 ? "kh-h1" : level === 2 ? "kh-h2" : "kh-h3";
      const heading = level + headingOffset;
      html += `<h${heading} class="${cls}">${await inlineMd(t.replace(/^#{1,3}\s/, ""), language)}</h${heading}>`;
    } else if (/^[-*]\s+/.test(t)) {
      if (!inList) { html += '<ul class="kh-ul">'; inList = true; }
      html += `<li>${await inlineMd(t.replace(/^[-*]\s+/, ""), language)}</li>`;
    } else if (t === "") {
      if (inList) { html += "</ul>"; inList = false; }
      html += "";
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<p class="kh-p">${await inlineMd(line, language)}</p>`;
    }
    lineIndex++;
  }
  if (inList) html += "</ul>";
  return html || '<p class="kh-p">—</p>';
}
