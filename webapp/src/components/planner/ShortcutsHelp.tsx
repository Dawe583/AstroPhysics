import { memo } from "react";
import { NeuCard } from "@/components/ui";

const ROWS: [string, string][] = [
  ["Ctrl/⌘ + K", "Command paleta"],
  ["g pak o / s / t / r", "Přehled / Studium / Úkoly / Roadmapa"],
  ["n", "Nový úkol (na stránce Úkoly)"],
  ["?", "Tato nápověda"],
  ["Esc", "Zavřít dialog"],
];

function ShortcutsHelpInner() {
  return (
    <NeuCard variant="raised" className="p-6">
      <h3 className="mb-3 font-semibold">Klávesové zkratky</h3>
      <ul className="space-y-1.5">
        {ROWS.map(([k, v]) => (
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
