import { useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { NeuCard } from "@/components/ui/NeuCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

const DEFAULT_PANEL = "systems";
const PANEL_RE = /^[a-z0-9-]+$/;

export default function StudioPage() {
  const { panelId } = useParams();
  const navigate = useNavigate();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const panel = panelId && PANEL_RE.test(panelId) ? panelId : DEFAULT_PANEL;
  const src = `/studio/index.html#${panel}`;

  useEffect(() => {
    const timer = window.setInterval(() => {
      try {
        const hash = frameRef.current?.contentWindow?.location.hash.slice(1) ?? "";
        if (hash && PANEL_RE.test(hash) && hash !== panel) {
          navigate(`/studio/${hash}`, { replace: true });
        }
      } catch { /* iframe not ready */ }
    }, 400);
    return () => window.clearInterval(timer);
  }, [navigate, panel]);

  return (
    <div className="page-stack">
      <SectionHeader
        title="Astro Studio"
        sub="Ověřené panely ze studijního donoru — včetně exoplanetárních systémů, světelných křivek a laboratoří. Evidence běží v rámci jedné PWA."
      />
      <NeuCard className="overflow-hidden p-0">
        <iframe
          key={src}
          ref={frameRef}
          src={src}
          title={`Astro Studio panel ${panel}`}
          className="block h-[calc(100dvh-190px)] min-h-[560px] w-full border-0 bg-white dark:bg-black"
          allow="clipboard-write"
        />
      </NeuCard>
    </div>
  );
}
