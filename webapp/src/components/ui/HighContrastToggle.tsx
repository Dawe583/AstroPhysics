import { useEffect, useState } from "react";
import { Eye, EyeSlash } from "@/lib/icons";
import { useI18n } from "@/lib/i18n";
import { NeuCard } from "./NeuCard";
import { NeuToggle } from "./NeuToggle";

export function HighContrastToggle() {
  const { t } = useI18n();
  const [enabled, setEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem("astrophysics-high-contrast");
      if (stored === "true") {
        setEnabled(true);
        document.documentElement.dataset.highContrast = "true";
      }
    } catch { /* ignore */ }
  }, []);

  const handleChange = (value: boolean) => {
    setEnabled(value);
    try {
      localStorage.setItem("astrophysics-high-contrast", value ? "true" : "false");
      document.documentElement.dataset.highContrast = value ? "true" : "false";
    } catch { /* ignore */ }
  };

  if (!mounted) {
    return (
      <NeuCard variant="inset-sm" className="flex items-center justify-between gap-4 px-5 py-4 opacity-50">
        <div className="flex items-center gap-2">
          <Eye size={18} className="text-[var(--nm-accent)]" weight="bold" aria-hidden="true" />
          <div>
            <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Vysoký kontrast")}</div>
            <div className="mt-0.5 text-xs text-[var(--nm-muted)]">{t("Zvýšit kontrast pro lepší čitelnost")}</div>
          </div>
        </div>
        <NeuToggle checked={false} onChange={() => {}} disabled label={t("Vysoký kontrast")} />
      </NeuCard>
    );
  }

  return (
    <NeuCard variant="inset-sm" className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="flex items-center gap-2">
        <span className="text-[var(--nm-accent)]" aria-hidden="true">
          {enabled ? <EyeSlash size={18} weight="bold" /> : <Eye size={18} weight="bold" />}
        </span>
        <div>
          <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Vysoký kontrast")}</div>
          <div className="mt-0.5 text-xs text-[var(--nm-muted)]">{t("Zvýšit kontrast pro lepší čitelnost")}</div>
        </div>
      </div>
      <NeuToggle checked={enabled} onChange={handleChange} label={enabled ? t("Zapnuto") : t("Vypnuto")} />
    </NeuCard>
  );
}
