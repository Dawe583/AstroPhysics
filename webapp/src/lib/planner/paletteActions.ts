/** Pripravene akce pro command paletu (Lab / Viz + planner).
 *  Integrator je zamerne NEZAPISUJE do CommandPalette.tsx sam — tento soubor jen
 *  predava data k rucnimu slouceni (viz /tmp/planner-store-patch.md).
 */
export interface PlannerPaletteAction {
  label: string;
  group: string;
  href?: string;
  event?: string;
}

export const PLANNER_PALETTE_ACTIONS: PlannerPaletteAction[] = [
  { label: "Lab — otevřít laboratoř", group: "Stránky", href: "/lab" },
  { label: "Viz — otevřít vizualizace", group: "Stránky", href: "/viz" },
  { label: "Začít fokus (25 min)", group: "Akce", event: "planner-focus-start" },
  { label: "Nový úkol", group: "Akce", href: "/tasks" },
  { label: "Dnešní přehled", group: "Akce", href: "/" },
  { label: "Měsíční cíle", group: "Akce", href: "/roadmap" },
];
