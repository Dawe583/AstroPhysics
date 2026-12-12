import { useState } from "react";
import { Eye, EyeSlash } from "@/lib/icons";
import { useI18n } from "@/lib/i18n";
import { NeuToggle } from "./NeuToggle";

export function HighContrastToggle() {
  const { t } = useI18n();
  const [enabled, setEnabled] = useState(() => document.documentElement.dataset.highContrast === "true");

  const handleChange = (value: boolean) => {
    setEnabled(value);
    document.documentElement.dataset.highContrast = String(value);
    try {
      localStorage.setItem("astrophysics-high-contrast", String(value));
    } catch { /* The preference still applies for this document. */ }
  };

  return (
    <div className="setting-row">
      <div className="flex items-center gap-2">
        <span className="text-[var(--nm-accent)]" aria-hidden="true">
          {enabled ? <EyeSlash size={18} weight="bold" /> : <Eye size={18} weight="bold" />}
        </span>
        <div>
          <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Vysoký kontrast")}</div>
          <div id="settings-contrast-hint" className="mt-0.5 text-xs text-[var(--nm-muted)]">{t("Zvýšit kontrast pro lepší čitelnost")}</div>
        </div>
      </div>
      <NeuToggle checked={enabled} onChange={handleChange} label={t("Vysoký kontrast")} describedBy="settings-contrast-hint" />
    </div>
  );
}
