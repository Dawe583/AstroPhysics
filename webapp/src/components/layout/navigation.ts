import type { IconType } from "@/lib/icons";
import { AtlasIcon } from "./AtlasIcon";
export interface DockNavItem {
  to: string;
  label: string;
  icon: IconType;
}

/** Primární sekce — jeden zdroj pravdy pro dock, rail i sheet. */
export const ALL_SECTIONS: DockNavItem[] = [
  { to: "/", label: "Pozorování", icon: AtlasIcon.scope },
  { to: "/sky", label: "Hvězdná mapa", icon: AtlasIcon.sky },
  { to: "/systems", label: "Systémy", icon: AtlasIcon.einsteinRing },
  { to: "/gw", label: "Gravitační vlny", icon: AtlasIcon.interferometer },
  { to: "/gallery", label: "Vesmír ve 3D", icon: AtlasIcon.cube },
  { to: "/lab", label: "Laboratoř", icon: AtlasIcon.prism },
  { to: "/viz", label: "Vizualizace", icon: AtlasIcon.wave },
  { to: "/dark-matter", label: "Temná hmota", icon: AtlasIcon.halo },
  {
    to: "/compact-objects",
    label: "Kompaktní objekty",
    icon: AtlasIcon.accretion,
  },
  { to: "/research", label: "Výzkum", icon: AtlasIcon.paper },
  { to: "/prehled", label: "Přehled", icon: AtlasIcon.transitCurve },
  { to: "/materials", label: "Materiály", icon: AtlasIcon.materials },
  { to: "/archive", label: "Archiv souborů", icon: AtlasIcon.archive },
  { to: "/learn", label: "Učení", icon: AtlasIcon.learn },
  { to: "/ladder", label: "Žebříček", icon: AtlasIcon.ladder },
  { to: "/studies", label: "Studium", icon: AtlasIcon.study },
  { to: "/projects", label: "Projekty", icon: AtlasIcon.projects },
  { to: "/tasks", label: "Úkoly", icon: AtlasIcon.tasks },
  { to: "/resources", label: "Zdroje", icon: AtlasIcon.resources },
  { to: "/roadmap", label: "Roadmapa", icon: AtlasIcon.roadmap },
  { to: "/settings", label: "Nastavení", icon: AtlasIcon.settings },
  { to: "/studio", label: "Studio", icon: AtlasIcon.studio },
  { to: "/install", label: "Instalace", icon: AtlasIcon.install },
  { to: "/kepler", label: "Keplerovy dráhy", icon: AtlasIcon.orbit },
  { to: "/experiments", label: "Atlas experimentů", icon: AtlasIcon.experiments },
  { to: "/moon", label: "Měsíční observatoř", icon: AtlasIcon.lunar },
  { to: "/signals", label: "Vědecká observatoř", icon: AtlasIcon.pulsar },
  { to: "/mission-control", label: "Mission Control", icon: AtlasIcon.fleet },
  { to: "/workspace", label: "Research Workspace", icon: AtlasIcon.workspace },
  { to: "/connections", label: "Mapa znalostí", icon: AtlasIcon.network },
];

export const DEFAULT_DOCK = ["/", "/studies", "/tasks", "/lab"];
export const SHORT_LABELS: Record<string, { cs: string; en: string }> = {
  "/workspace": {cs:"Plocha",en:"Desk"},
  "/connections": {cs:"Vazby",en:"Map"},
  "/mission-control": {cs:"Družice",en:"Fleet"},
  "/signals": {cs:"Věda",en:"Science"},
  "/": { cs: "Obloha", en: "Sky" },
  "/moon": { cs: "Měsíc", en: "Moon" },
  "/kepler": { cs: "Dráhy", en: "Orbits" },
  "/experiments": { cs: "Pokusy", en: "Atlas" },
  "/settings": { cs: "Volby", en: "Prefs" },
  "/gallery": { cs: "3D", en: "3D" },
  "/archive": { cs: "Archiv", en: "Files" },
  "/sky": { cs: "Mapa", en: "Map" },
  "/materials": { cs: "Sbírka", en: "Shelf" },
  "/gw": { cs: "Vlny", en: "Waves" },
  "/lab": { cs: "Lab", en: "Lab" },
  "/viz": { cs: "Modely", en: "Models" },
  "/dark-matter": { cs: "Halo", en: "Halo" },
  "/compact-objects": { cs: "Díry", en: "Holes" },
  "/ladder": { cs: "Žebřík", en: "Ladder" },
  "/resources": { cs: "Zdroje", en: "Library" },
  "/roadmap": { cs: "Plán", en: "Plan" },
  "/install": { cs: "Instalace", en: "Install" },
};
const USAGE_KEY = "astrophysics-dock-usage";
const PICKS_KEY = "astrophysics-dock-picks";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function readUsage(): Record<string, number> {
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function readCachedPicks(): { date: string; picks: string[] } | null {
  try {
    const raw = localStorage.getItem(PICKS_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p && typeof p.date === "string" && Array.isArray(p.picks)) return p;
    return null;
  } catch {
    return null;
  }
}

/** Chytry vyber 4: default, pak top-3 + 4. slot. Nastaveni nikdy v docku. */
export function pickSmartDock(randomMode: boolean): string[] {
  const cached = readCachedPicks();
  if (cached && cached.date === todayKey() && valid(cached.picks)) {
    // I pri randomMode drzime denni stabilitu (svalova pamet + testy).
    return cached.picks;
  }
  const usage = readUsage();
  const candidates = ALL_SECTIONS.map((s) => s.to).filter(
    (p) => p !== "/settings",
  );
  let picks: string[];
  if (Object.keys(usage).length === 0) {
    picks = [...DEFAULT_DOCK];
  } else {
    const ranked = candidates
      .map((p) => ({ p, t: usage[p] ?? 0 }))
      .sort(
        (a, b) =>
          b.t - a.t || DEFAULT_DOCK.indexOf(a.p) - DEFAULT_DOCK.indexOf(b.p),
      );
    // Top-3 nejpouzivanejsi + 4. slot:
    const top3 = ranked.slice(0, 3).map((r) => r.p);
    let fourth: string;
    if (randomMode) {
      const rest = candidates.filter((p) => !top3.includes(p));
      fourth = rest[Math.floor(Math.random() * rest.length)] ?? DEFAULT_DOCK[3];
    } else {
      fourth = ranked.find((r) => !top3.includes(r.p))?.p ?? DEFAULT_DOCK[3];
    }
    picks = [...top3, fourth];
    // Fallback: kdyby top3 neobsahoval zaklad, drz alespon platne cesty
    picks = picks.filter((p) => candidates.includes(p));
    while (picks.length < 4) {
      const fill = DEFAULT_DOCK.find((d) => !picks.includes(d));
      if (!fill) break;
      picks.push(fill);
    }
  }
  if (randomMode && picks.length === 4) {
    // Rotace 4. slotu: nahodne, ale stabilne na 1 den.
    const rest = candidates.filter(
      (p) => !picks.slice(0, 3).includes(p) && p !== "/settings",
    );
    picks[3] = rest[Math.floor(Math.random() * rest.length)] ?? picks[3];
  }
  picks = picks.filter((p) => p !== "/settings").slice(0, 4);
  try {
    localStorage.setItem(
      PICKS_KEY,
      JSON.stringify({ date: todayKey(), picks }),
    );
  } catch {
    /* ignore */
  }
  return picks;
}

export function recordDockUsage(path: string) {
  try {
    const usage = readUsage();
    usage[path] = Date.now();
    // Udrz max ~30 zaznamu
    const entries = Object.entries(usage)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30);
    localStorage.setItem(
      USAGE_KEY,
      JSON.stringify(Object.fromEntries(entries)),
    );
  } catch {
    /* ignore */
  }
}

export const GROUPS = [
  {
    cs: "Průzkum",
    en: "Explore",
    items: [0, 25, 1, 4, 23, 21, 2].map((i) => ALL_SECTIONS[i]),
  },
  {
    cs: "Věda",
    en: "Science",
    items: [28, 29, 27, 26, 5, 24, 6, 3, 7, 8, 9].map((i) => ALL_SECTIONS[i]),
  },
  { cs: "Studovna", en: "Study", items: ALL_SECTIONS.slice(10, 20) },
  {
    cs: "Aplikace",
    en: "Application",
    items: [ALL_SECTIONS[20], ALL_SECTIONS[22]],
  },
];

const PINS = "astrophysics-dock-custom";
export function readPins(): string[] | null {
  try {
    const picks = JSON.parse(localStorage.getItem(PINS) ?? "null");
    return valid(picks) ? picks : null;
  } catch {
    return null;
  }
}
function valid(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    new Set(value).size === 4 &&
    value.every((path) => ALL_SECTIONS.some((item) => item.to === path))
  );
}
export function savePins(picks: string[] | null) {
  if (picks === null) localStorage.removeItem(PINS);
  else localStorage.setItem(PINS, JSON.stringify(picks));
}
