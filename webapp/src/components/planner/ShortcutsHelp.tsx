import { memo } from "react";
import { NeuCard } from "@/components/ui";
import { useI18n } from "@/lib/i18n/store";

function ShortcutsHelpInner() {
  const { t } = useI18n();
  const rows: [string, string][] = [
    ["Ctrl/⌘ + K", t("Command paleta")],
    ["n", t("Přeskočit na pole pro nový úkol (na stránce Úkoly)")],
    ["?", t("Tato nápověda (na stránce Úkoly)")],
    ["Esc", t("Zavřít dialog")],
  ];
  return (
    <NeuCard variant="raised" className="p-6">
      <h2 className="mb-3 font-semibold">{t("Klávesové zkratky")}</h2>
      <ul className="space-y-1.5">
        {rows.map(([k, v]) => (
          <li key={k} className="flex items-center gap-3 text-sm">
            <kbd className="nm-inset-sm rounded-lg px-2 py-0.5 mono text-[11px]">{k}</kbd>
            <span className="text-[var(--nm-muted)]">{v}</span>
          </li>
        ))}
      </ul>
    </NeuCard>
  );

}

export const ShortcutsHelp = memo(ShortcutsHelpInner);
