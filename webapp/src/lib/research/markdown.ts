/** Markdown-lite + LaTeX-lite -> bezpečné HTML. KaTeX (JS+CSS) se načítá dynamicky přes sdílený loader z lib/viz/katexLoader — žádný statický import. */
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

async function renderTex(source: string, tex: string, display: boolean): Promise<string> {
  try {
    const renderToString = await loadKatex();
    const rendered = renderToString(unescapeHtml(tex), { displayMode: display, output: "htmlAndMathml", throwOnError: true, strict: "warn", trust: false });
    return display
      ? `<div class="kh-tex-block" role="region" tabindex="0" aria-label="Posouvatelný matematický vzorec">${rendered}</div>`
      : rendered;
  } catch {
    return `<span class="kh-tex-fallback">${source}</span>`;
  }
}

async function inlineMd(s: string): Promise<string> {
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
    maths.push(renderTex(source, tex, display));
    return `${mark}KHM${maths.length - 1}${mark}`;
  };
  s = s.replace(/\$\$([^$]+)\$\$/g, (source, tex) => maskMath(source, tex, true));
  s = s.replace(/\$([^$\n]+)\$/g, (source, tex) => maskMath(source, tex, false));
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|\W)\*([^\n*]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="kh-link">$1</a>');
  s = s.replace(new RegExp(`${mark}KHD${mark}`, "g"), "$");
  s = s.replace(/href="([^"]*)"/g, (_m, href) =>
    `href="${href.replace(new RegExp(`${mark}KHC(\\d+)${mark}`, "g"), (_t: string, i: string) => codeTexts[Number(i)] ?? _t)}"`);
  s = s.replace(new RegExp(`${mark}KHC(\\d+)${mark}`, "g"), (_m, i) => codes[Number(i)] ?? "");
  const renderedMaths = await Promise.all(maths);
  s = s.replace(new RegExp(`${mark}KHM(\\d+)${mark}`, "g"), (_m, i) => renderedMaths[Number(i)] ?? "");
  return s;
}

export async function renderMarkdownLite(md: string): Promise<string> {
  const lines = escapeHtml(md).split("\n");
  let html = "";
  let inList = false;
  for (const line of lines) {
    const t = line.trim();
    if (/^#{1,3}\s/.test(t)) {
      if (inList) { html += "</ul>"; inList = false; }
      const level = t.startsWith("### ") ? 3 : t.startsWith("## ") ? 2 : 1;
      const cls = level === 1 ? "kh-h1" : level === 2 ? "kh-h2" : "kh-h3";
      html += `<h${level} class="${cls}">${await inlineMd(t.replace(/^#{1,3}\s/, ""))}</h${level}>`;
    } else if (/^[-*]\s+/.test(t)) {
      if (!inList) { html += '<ul class="kh-ul">'; inList = true; }
      html += `<li>${await inlineMd(t.replace(/^[-*]\s+/, ""))}</li>`;
    } else if (t === "") {
      if (inList) { html += "</ul>"; inList = false; }
      html += "";
    } else {
      if (inList) { html += "</ul>"; inList = false; }
      html += `<p class="kh-p">${await inlineMd(line)}</p>`;
    }
  }
  if (inList) html += "</ul>";
  return html || '<p class="kh-p">—</p>';
}
