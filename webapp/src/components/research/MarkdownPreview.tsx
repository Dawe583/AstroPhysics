import { useMemo } from "react";
import { renderMarkdownLite } from "@/lib/research/markdown";

export default function MarkdownPreview({ source }: { source: string }) {
  const html = useMemo(() => renderMarkdownLite(source || "—"), [source]);
  return (
    <div className="nm-inset rounded-xl p-4 text-sm leading-relaxed kh-preview">
      <style>{`.kh-preview .kh-h1{font-size:1.05rem;font-weight:700;margin:.1rem 0 .3rem}.kh-preview .kh-h2{font-size:.95rem;font-weight:700;margin:.4rem 0 .2rem}.kh-preview .kh-h3{font-size:.85rem;font-weight:700;margin:.3rem 0 .15rem}.kh-preview .kh-p{margin:.25rem 0;color:var(--nm-text)}.kh-preview .kh-ul{margin:.25rem 0 .25rem 1.1rem;list-style:disc}.kh-preview .kh-code{background:rgba(13,148,136,.12);border-radius:.35rem;padding:.05rem .35rem;font-size:.8em}.kh-preview .kh-tex-fallback{background:rgba(99,102,241,.12);border-radius:.35rem;padding:.05rem .35rem;font-style:italic}.kh-preview .kh-tex-block{display:block;padding:.4rem .6rem;margin:.3rem 0;overflow-x:auto}.kh-preview .katex-display{margin:.35rem 0;overflow-x:auto;overflow-y:hidden}.kh-preview .kh-link{color:#0d9488;text-decoration:underline}`}</style>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: vlastní sanitizovaný renderer */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
