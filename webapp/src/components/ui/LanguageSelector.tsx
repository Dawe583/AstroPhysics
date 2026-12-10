import { Globe } from "@/lib/icons";
import { useI18n, type Language } from "@/lib/i18n";
import { NeuCard } from "./NeuCard";

const LANGUAGES: { value: Language; label: string; flag: string }[] = [
  { value: "cs", label: "Čeština", flag: "🇨🇿" },
  { value: "en", label: "English", flag: "🇬🇧" },
];

export function LanguageSelector() {
  const { language, setLanguage, t } = useI18n();

  return (
    <NeuCard variant="inset-sm" className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="flex items-center gap-2">
        <Globe size={18} className="text-[var(--nm-accent)]" weight="bold" aria-hidden="true" />
        <div>
          <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Jazyk")}</div>
          <div className="mt-0.5 text-xs text-[var(--nm-muted)]">
            {t("Vyberte jazyk rozhraní")}
          </div>
        </div>
      </div>
      <div className="flex gap-1">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.value}
            type="button"
            onClick={() => setLanguage(lang.value)}
            aria-label={lang.label}
            aria-pressed={language === lang.value}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 rounded-nm-full text-sm font-medium
              transition-all duration-150 min-h-[44px] min-w-[44px]
              ${language === lang.value
                ? "bg-[var(--nm-accent)] text-[var(--nm-bg)]"
                : "text-[var(--nm-muted)] hover:bg-white/40 dark:hover:bg-white/5"
              }
            `}
          >
            <span className="text-base" aria-hidden="true">{lang.flag}</span>
            <span className="hidden sm:inline">{lang.label}</span>
          </button>
        ))}
      </div>
    </NeuCard>
  );
}
