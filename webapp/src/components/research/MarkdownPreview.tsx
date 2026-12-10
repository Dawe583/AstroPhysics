import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/store";
import { renderMarkdownLite } from "@/lib/research/markdown";

export default function MarkdownPreview({ source }: { source: string }) {
  const { t } = useI18n();
  const [html, setHtml] = useState("");
  const [prevSource, setPrevSource] = useState(source);
  if (source !== prevSource) {
    setPrevSource(source);
    setHtml("");
  }
  useEffect(() => {
    let cancelled = false;
    renderMarkdownLite(source || "—")
      .then((rendered) => {
        if (!cancelled) setHtml(rendered);
      })
      .catch(() => {
        if (!cancelled) setHtml('<p class="kh-p">—</p>');
      });
    return () => {
      cancelled = true;
    };
  }, [source]);
  return (
    <div className="nm-inset rounded-xl p-4 text-sm leading-relaxed kh-preview" aria-busy={html === ""}>
      <style>{`.kh-preview .kh-h1{font-size:1.05rem;font-weight:700;margin:.1rem 0 .3rem}.kh-preview .kh-h2{font-size:.95rem;font-weight:700;margin:.4rem 0 .2rem}.kh-preview .kh-h3{font-size:.85rem;font-weight:700;margin:.3rem 0 .15rem}.kh-preview .kh-p{margin:.25rem 0;color:var(--nm-text)}.kh-preview .kh-ul{margin:.25rem 0 .25rem 1.1rem;list-style:disc}.kh-preview .kh-code{background:var(--nm-accent-soft);border-radius:.35rem;padding:.05rem .35rem;font-size:.8em}.kh-preview .kh-tex-fallback{background:color-mix(in srgb, var(--nm-accent-2) 12%, transparent);border-radius:.35rem;padding:.05rem .35rem;font-style:italic}.kh-preview .kh-link{color:var(--nm-accent);text-decoration:underline;text-underline-offset:2px}.kh-preview .kh-tex-block{display:block;padding:.4rem .6rem;margin:.3rem 0;overflow-x:auto}.kh-preview .kh-tex-block .katex-display{margin:0;overflow:visible}`}</style>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: vlastní sanitizovaný renderer */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {html === "" && <p className="kh-p">{t("Načítání náhledu…")}</p>}
    </div>
  );
}
