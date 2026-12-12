import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/store";
import { renderMarkdownLite } from "@/lib/research/markdown";

export default function MarkdownPreview({ source }: { source: string }) {
  const { t, language } = useI18n();
  const [html, setHtml] = useState("");
  const [prevSource, setPrevSource] = useState(source);
  if (source !== prevSource) {
    setPrevSource(source);
    setHtml("");
  }
  useEffect(() => {
    let cancelled = false;
    renderMarkdownLite(source || "—", { language, headingOffset: 2 })
      .then((rendered) => {
        if (!cancelled) setHtml(rendered);
      })
      .catch(() => {
        if (!cancelled) setHtml('<p class="kh-p">—</p>');
      });
    return () => {
      cancelled = true;
    };
  }, [source, language]);
  return (
    <div className="kh-preview" aria-busy={html === ""}>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: vlastní sanitizovaný renderer */}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {html === "" && <p className="kh-p">{t("Načítání náhledu…")}</p>}
    </div>
  );
}
