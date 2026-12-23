import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { useI18n } from "@/lib/i18n/store";

export function BounceLab() {
  const { t } = useI18n();
  return (
    <div className="science-lab-grid">
      <div className="science-stage">
        <svg className="penrose-svg" viewBox="0 0 280 280" role="img" aria-label={t("Odraz bílé díry")}>
          <polygon points="140,20 260,140 140,260 20,140" fill="none" stroke="var(--hairline)" />
          <path d="M140 20 L140 260" stroke="var(--nm-muted)" strokeDasharray="3 4" />
          <path d="M20 140 L260 140" stroke="var(--nm-muted)" strokeDasharray="3 4" />
          <path d="M80 80 L200 200" stroke="var(--nm-accent)" />
          <path d="M80 200 L200 80" stroke="var(--trace)" />
          <circle cx="140" cy="140" r="8" fill="var(--nm-accent)" />
          <text x="148" y="48" fontSize="11" fill="currentColor">i+</text>
          <text x="148" y="246" fontSize="11" fill="currentColor">i−</text>
          <text x="232" y="136" fontSize="11" fill="currentColor">i0</text>
        </svg>
      </div>
      <div>
        <p className="atlas-kicker"><AtlasIcon.whiteHole size={18} /> {t("Odraz bílé díry")}</p>
        <p className="science-note">{t("Klasický Kruskalův diagram končí singularitou. Odraz černé díry v bílou je teoretický model, ne pozorování.")}</p>
      </div>
    </div>
  );
}
