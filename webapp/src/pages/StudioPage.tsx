import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SectionHeader } from "@/components/ui/SectionHeader";

const DEFAULT_PANEL = "systems";
const PANEL_RE = /^[a-z0-9-]+$/;

export default function StudioPage() {
  const { panelId } = useParams();
  const navigate = useNavigate();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const panel = panelId && PANEL_RE.test(panelId) ? panelId : DEFAULT_PANEL;
  const src = `/studio/index.html#${panel}`;

  useEffect(() => {
    setLoaded(false);
  }, [src]);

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
      <div className="studio-status" role="status">
        <span className="studio-status__label"><span className="studio-status__pulse" aria-hidden="true" /> verified donor online</span>
        <span className="studio-status__meta">panel <strong className="mono">{panel}</strong> · fold evidence TRAPPIST-1 ověřena</span>
      </div>
      <div className="studio-frame">
        <span className="studio-frame__scan" aria-hidden="true" />
        <div className="studio-frame__viewport">
          <div className="studio-frame__loading" data-loaded={loaded}>načítání observatoře…</div>
          <iframe
            key={src}
            ref={frameRef}
            src={src}
            title={`Astro Studio panel ${panel}`}
            allow="clipboard-write"
            onLoad={() => setLoaded(true)}
          />
        </div>
      </div>
    </div>
  );
}
