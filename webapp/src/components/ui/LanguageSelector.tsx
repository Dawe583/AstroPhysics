import { Globe } from "@/lib/icons";
import { useI18n, type Language } from "@/lib/i18n";

const LANGUAGES: { value: Language; label: string; short: string }[] = [
  { value: "cs", label: "Čeština", short: "CS" },
  { value: "en", label: "English", short: "EN" },
];

export function LanguageSelector() {
  const { language, setLanguage, t } = useI18n();

  return (
    <div className="setting-row">
      <div className="flex items-center gap-2">
        <Globe size={18} className="text-[var(--nm-accent)]" weight="bold" aria-hidden="true" />
        <div>
          <div className="text-sm font-semibold text-[var(--nm-text)]">{t("Jazyk")}</div>
          <div id="settings-language-hint" className="mt-0.5 text-xs text-[var(--nm-muted)]">
            {t("Vyberte jazyk rozhraní")}
          </div>
        </div>
      </div>
      <div className="language-choice" role="group" aria-label={t("Jazyk")} aria-describedby="settings-language-hint">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.value}
            type="button"
            onClick={() => setLanguage(lang.value)}
            aria-label={lang.label}
            aria-pressed={language === lang.value}
            lang={lang.value}
          >
            <span className="sm:hidden" aria-hidden="true">{lang.short}</span>
            <span className="hidden sm:inline">{lang.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
