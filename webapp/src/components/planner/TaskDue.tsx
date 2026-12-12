import { format, isValid, parseISO } from "date-fns";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor } from "@/lib/utils";

// Task imports can predate the date picker. A malformed entry must not throw
// while formatting one row, or silently roll over into a different deadline.
export function TaskDue({ due, today }: { due: string; today?: string }) {
  const { language, t } = useI18n();
  const date = typeof due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(due) ? parseISO(due) : null;
  if (!date || !isValid(date)) return <span>{language === "en" ? "Invalid date" : "Neplatné datum"}</span>;
  const late = Boolean(today && due < today);
  return (
    <time dateTime={due} data-late={late}>
      {late && <span>{t("Po termínu")} · </span>}
      {due === today && <span>{t("Dnes")} · </span>}
      {format(date, language === "en" ? "MMM d, yyyy" : "d. M. yyyy", { locale: dateLocaleFor(language) })}
    </time>
  );
}
