import { create } from "zustand";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n/store";
import { safeWebUrl } from "@/lib/utils";
import type {
  Week,
  WeekStatus,
  Project,
  ProjectStatus,
  Note,
  Task,
  TaskStatus,
  Resource,
  RoadmapStage,
  Priority,
  MonthlyGoal,
  Habit,
} from "@/lib/types";
import { taskKanban } from "@/lib/types";
import type { DiaryEntry, LibraryItem, Observation } from "@/lib/research/types";

export interface DashboardState {
  weeks: Week[];
  projects: Project[];
  notes: Note[];
  tasks: Task[];
  resources: Resource[];
  roadmap: RoadmapStage[];
  dark: boolean;
  toggleWeek: (id: number) => void;
  setWeekStatus: (id: number, status: WeekStatus) => void;
  resetWeeks: () => void;
  setProjectStatus: (id: string, status: ProjectStatus) => void;
  setProjectProgress: (id: string, progress: number) => void;
  addProject: (p: Project) => void;
  addNote: (n: Note) => void;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
  addTask: (t: Task) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addResource: (r: Resource) => void;
  deleteResource: (id: string) => void;
  toggleStage: (id: string) => void;
  toggleTheme: () => void;
  // --- Planner rozsireni (aditivni, puvodni API zachovano) ---
  monthlyGoals: MonthlyGoal[];
  habits: Habit[];
  moveWeek: (id: number, dir: 1 | -1) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  setTaskProject: (id: string, projectId: string | undefined) => void;
  bulkSetTasksDone: (ids: string[], done: boolean) => void;
  deleteTasks: (ids: string[]) => void;
  importTasks: (tasks: Task[]) => void;
  addGoal: (g: MonthlyGoal) => void;
  toggleGoal: (id: string) => void;
  bumpGoal: (id: string, by: number) => void;
  deleteGoal: (id: string) => void;
  addHabit: (h: Habit) => void;
  toggleHabitDay: (id: string, day: string) => void;
  deleteHabit: (id: string) => void;
  // --- Knowledge-Hub rozsireni (aditivni, puvodni API zachovano) ---
  diary: DiaryEntry[];
  library: LibraryItem[];
  observations: Observation[];
  addDiary: (d: DiaryEntry) => void;
  deleteDiary: (id: string) => void;
  addLibraryItem: (i: LibraryItem) => void;
  updateLibraryItem: (id: string, patch: Partial<LibraryItem>) => void;
  deleteLibraryItem: (id: string) => void;
  addObservation: (o: Observation) => void;
  deleteObservation: (id: string) => void;
}

export const STORAGE_KEY = "astrophysics-dashboard-v3";
const LEGACY_STORAGE_KEY = "astrophysics-dashboard-v2";

const seedWeeks: Week[] = [
  {
    id: 1,
    number: "01",
    title: "Diagnostika a nástroje",
    topic: "Úvod do studijního plánu a toolkitu (Python, LaTeX, Git).",
    goal: "Rozjet repozitář, virtuální prostředí a poznámkový systém.",
    status: "todo",
  },
  {
    id: 2,
    number: "02",
    title: "Funkce a komplexní čísla",
    topic: "Reálné funkce, limity, komplexní rovina a Eulerův vzorec.",
    goal: "Zvládnout práci s komplexními čísly a Taylorovy řady.",
    status: "todo",
  },
  {
    id: 3,
    number: "03",
    title: "Derivace a integrály",
    topic: "Parciální derivace, gradient, integrály a jejich numerika.",
    goal: "Odvodit klíčové integrály a numericky je ověřit v notebooku.",
    status: "todo",
  },
  {
    id: 4,
    number: "04",
    title: "Lineární algebra",
    topic: "Vektory, matice, vlastní čísla a vektorové prostory.",
    goal: "Použít SVD a vlastní čísla na reálná astrodata.",
    status: "todo",
  },
  {
    id: 5,
    number: "05",
    title: "ODE a dynamické systémy",
    topic: "Diferenciální rovnice, fázové portréty, fixní body.",
    goal: "Vyřešit harmonický oscilátor analyticky i numericky (RK4).",
    status: "todo",
  },
  {
    id: 6,
    number: "06",
    title: "Pravděpodobnost a nejistoty",
    topic: "Rozdělení, Bayesova věta, chyby měření, Monte Carlo.",
    goal: "Provést Monte Carlo propagaci nejistot na příkladu.",
    status: "todo",
  },
  {
    id: 7,
    number: "07",
    title: "Newtonova mechanika",
    topic: "Zákony síly, práce, energie, moment hybnosti.",
    goal: "Odvodit pohyb rovinné soustavy a ověřit symulací.",
    status: "todo",
  },
  {
    id: 8,
    number: "08",
    title: "Lagrange a orbity",
    topic: "Lagrangeova mechanika, Keplerovy zákony, dvojité soustavy.",
    goal: "Implementovat integrátor orbity a spočítat efemeridy.",
    status: "todo",
  },
  {
    id: 9,
    number: "09",
    title: "Elektromagnetismus",
    topic: "Maxwellovy rovnice, vlny, záření, polarizace.",
    goal: "Spočítat intenzitu záření a spektrum dipólu.",
    status: "todo",
  },
  {
    id: 10,
    number: "10",
    title: "Termodynamika",
    topic: "Entropie, statistická fyzika, záření černého tělesa.",
    goal: "Odvodit Planckův zákon a porovnat s pozorováním.",
    status: "todo",
  },
  {
    id: 11,
    number: "11",
    title: "QM a speciální relativita",
    topic: "Vlnové funkce, Pauliho princip, Lorentzova transformace.",
    goal: "Vyřešit částici v potenciálu a relativistické kinematiky kolizí.",
    status: "todo",
  },
  {
    id: 12,
    number: "12",
    title: "Astrodata mini-projekt",
    topic: "Kompletní datová pipeline: stažení, čištění, analýza, vizualizace.",
    goal: "Dokončit mini-projekt a prezentovat výsledky.",
    status: "todo",
  },
];

const seedProjects: Project[] = [
  {
    id: "p1",
    number: "01",
    name: "Physics Foundations",
    description: "Jednotky, numerika, ODE a Monte Carlo v jednom repozitáři.",
    status: "active",
    priority: "high",
    progress: 60,
    tags: ["numerika", "python"],
    links: [
      { label: "Repozitář", href: "https://github.com/astro/physics-foundations" },
    ],
  },
  {
    id: "p2",
    number: "02",
    name: "Orbital Mechanics",
    description: "Keplerovy orbity, poruchy a numerické integrátory.",
    status: "planned",
    priority: "high",
    progress: 20,
    tags: ["orbity", "integrátory"],
    links: [
      { label: "Kepler dataset", href: "https://archive.stsci.edu/kepler/" },
    ],
  },
  {
    id: "p3",
    number: "03",
    name: "Astrodata",
    description: "Analýza světelné křivky nebo spektra vybraného objektu.",
    status: "planned",
    priority: "medium",
    progress: 10,
    tags: ["data", "astroPy"],
    links: [{ label: "Astropy", href: "https://www.astropy.org/" }],
  },
  {
    id: "p4",
    number: "04",
    name: "Stellar Evolution",
    description: "Modelování hvězdného vývoje na H-R diagramu.",
    status: "planned",
    priority: "medium",
    progress: 0,
    tags: ["hvězdy", "modely"],
    links: [{ label: "MESA", href: "https://mesa.sourceforge.io/" }],
  },
  {
    id: "p5",
    number: "05",
    name: "Cosmology",
    description: "FLRW model a expanze vesmíru, hustota parametrů.",
    status: "planned",
    priority: "low",
    progress: 0,
    tags: ["kosmologie", "FLRW"],
    links: [{ label: "Carroll GR", href: "https://arxiv.org/gr-qc" }],
  },
];

const seedNotes: Note[] = [
  {
    id: "n1",
    title: "Pozorování proměnných hvězd",
    content:
      "Porovnat světelné křivky δ Cephei s modelem pulzace. Zkontrolovat periody a amplitudy, navrhnout vlastní pozorovací plán.",
    date: "2026-08-28",
    tags: ["hvězdy", "observace"],
    pinned: true,
  },
  {
    id: "n2",
    title: "Simulace akrečních disků",
    content:
      "Zjednodušený model tenkého disku s Shakura–Sunyaevovým řešením. Ověřit teplotní profil T(r) ~ r^{-3/4} a porovnat s literaturou.",
    date: "2026-09-01",
    tags: ["akrece", "simulace"],
    pinned: false,
  },
  {
    id: "n3",
    title: "Spektrální klasifikace hvězd",
    content:
      "Procvičit Morgan–Keenanovu klasifikaci na vzorku spekter. Klíčové linie: Balmerova série, Ca II H a K, molekulární pásy TiO u M hvězd.",
    date: "2026-09-04",
    tags: ["spektra", "klasifikace"],
    pinned: false,
  },
];

const seedTasks: Task[] = [
  {
    id: "t1",
    title: "Dokončit Week 3 notebook",
    done: false,
    priority: "high",
    weekId: 3,
    due: "2026-09-12",
  },
  { id: "t2", title: "Odvodit Euler-Lagrange", done: false, priority: "high", weekId: 8 },
  { id: "t3", title: "Stáhnout Kepler dataset", done: true, priority: "medium", weekId: 12 },
  { id: "t4", title: "Napsat testy pro RK4", done: false, priority: "medium", weekId: 5 },
  { id: "t5", title: "Přečíst kapitolu 11 Carroll", done: false, priority: "low" },
  { id: "t6", title: "Aktualizovat research diary", done: true, priority: "low" },
];

const seedResources: Resource[] = [
  {
    id: "r1",
    title: "Carroll — Spacetime and Geometry",
    kind: "book",
    url: "https://www.preposterousuniverse.com/grnotes/",
    note: "Hlavní učebnice obecné relativity.",
  },
  {
    id: "r2",
    title: "MTW — Gravitation",
    kind: "book",
    url: "https://press.princeton.edu/books/hardcover/9780691177793/gravitation",
    note: "Encyklopedická referencence pro pokročilé témy.",
  },
  {
    id: "r3",
    title: "Kepler dataset",
    kind: "dataset",
    url: "https://archive.stsci.edu/kepler/",
    note: "Světelné křivky pro mini-projekt.",
  },
  {
    id: "r4",
    title: "Astropy",
    kind: "tool",
    url: "https://www.astropy.org/",
    note: "Standardní knihovna pro astrofyzikální výpočty.",
  },
  {
    id: "r5",
    title: "NASA Exoplanet Archive",
    kind: "dataset",
    url: "https://exoplanetarchive.ipac.caltech.edu/",
    note: "Parametry exoplanet a hostitelských hvězd.",
  },
  {
    id: "r6",
    title: "Coursera: Astrophysics",
    kind: "course",
    url: "https://www.coursera.org/learn/astro",
    note: "Základní přehledový kurz.",
  },
  {
    id: "r7",
    title: "LaTeX template",
    kind: "tool",
    url: "https://www.overleaf.com/latex/templates",
    note: "Šablona pro protokoly a zápočty.",
  },
  {
    id: "r8",
    title: "arXiv gr-qc",
    kind: "paper",
    url: "https://arxiv.org/list/gr-qc/recent",
    note: "Aktuální články z obecné relativity.",
  },
];

const seedRoadmap: RoadmapStage[] = [
  {
    id: "s1",
    title: "Bakalář",
    period: "1.–12. týden",
    topics: ["Matematika", "Fyzika", "QM", "Data"],
    done: true,
  },
  {
    id: "s2",
    title: "Magistr",
    period: "rok 2–3",
    topics: ["Geometrie", "QFT", "GR", "Reprodukce"],
    done: false,
  },
  {
    id: "s3",
    title: "PhD / Frontier",
    period: "rok 4+",
    topics: ["Literatura", "Model", "Vlastní výzkum"],
    done: false,
  },
];

const seedGoals: MonthlyGoal[] = [];
const seedHabits: Habit[] = [];

const seedLibrary: LibraryItem[] = [
  {
    id: "lib-seed-1",
    title: "Planck 2018 results. VI. Cosmological parameters",
    authors: "Planck Collaboration",
    year: "2020",
    kind: "paper",
    arxiv: "1807.06209",
    doi: "10.1051/0004-6361/201833910",
    status: "to-read",
    rating: 0,
  },
];

let seedCache: Pick<DashboardState, "weeks" | "projects" | "notes" | "tasks" | "resources" | "roadmap" | "monthlyGoals" | "habits" | "diary" | "library" | "observations" | "dark"> | null = null;

/** Lina inicializace seed dat — vytvori se az pri prvnim pouziti store, pak z cache. */
function getSeedData() {
  if (seedCache) return seedCache;
  seedCache = {
    weeks: seedWeeks,
    projects: seedProjects,
    notes: seedNotes,
    tasks: seedTasks,
    resources: seedResources,
    roadmap: seedRoadmap,
    monthlyGoals: seedGoals,
    habits: seedHabits,
    diary: [],
    library: seedLibrary,
    observations: [],
    dark: true,
  };
  return seedCache;
}

const seedState: DashboardState = {
  weeks: seedWeeks,
  projects: seedProjects,
  notes: seedNotes,
  tasks: seedTasks,
  resources: seedResources,
  roadmap: seedRoadmap,
  monthlyGoals: seedGoals,
  habits: seedHabits,
  diary: [],
  library: seedLibrary,
  observations: [],
  dark: true,
  toggleWeek: () => {},
  setWeekStatus: () => {},
  resetWeeks: () => {},
  setProjectStatus: () => {},
  setProjectProgress: () => "",
  addProject: () => {},
  addNote: () => {},
  updateNote: () => {},
  deleteNote: () => {},
  togglePin: () => {},
  addTask: () => {},
  toggleTask: () => {},
  deleteTask: () => {},
  addResource: () => {},
  deleteResource: () => {},
  toggleStage: () => {},
  toggleTheme: () => {},
  moveWeek: () => {},
  setTaskStatus: () => {},
  setTaskProject: () => {},
  bulkSetTasksDone: () => {},
  deleteTasks: () => {},
  importTasks: () => {},
  addGoal: () => {},
  toggleGoal: () => {},
  bumpGoal: () => {},
  deleteGoal: () => {},
  addHabit: () => {},
  toggleHabitDay: () => {},
  deleteHabit: () => {},
  addDiary: () => {},
  deleteDiary: () => {},
  addLibraryItem: () => {},
  updateLibraryItem: () => {},
  deleteLibraryItem: () => {},
  addObservation: () => {},
  deleteObservation: () => {},
};

const nextWeekStatus = (status: WeekStatus): WeekStatus =>
  status === "todo" ? "in-progress" : status === "in-progress" ? "done" : "todo";

const weekStatusWeight = (status: WeekStatus): number =>
  status === "done" ? 1 : status === "in-progress" ? 0.5 : 0;

export const selectWeekProgress = (state: DashboardState): number => {
  if (state.weeks.length === 0) return 0;
  const total = state.weeks.reduce((acc, w) => acc + weekStatusWeight(w.status), 0);
  return Math.round((total / state.weeks.length) * 100);
};

export const selectProjectStats = (state: DashboardState): {
  total: number;
  active: number;
  completed: number;
  planned: number;
  paused: number;
} => {
  const count = (s: ProjectStatus) =>
    state.projects.filter((p) => p.status === s).length;
  return {
    total: state.projects.length,
    active: count("active"),
    completed: count("completed"),
    planned: count("planned"),
    paused: count("paused"),
  };
};

export const selectTaskStats = (state: DashboardState): {
  total: number;
  done: number;
  open: number;
} => {
  const done = state.tasks.filter((t) => t.done).length;
  return { total: state.tasks.length, done, open: state.tasks.length - done };
};

interface PersistedState {
  weeks: Week[];
  projects: Project[];
  notes: Note[];
  tasks: Task[];
  resources: Resource[];
  roadmap: RoadmapStage[];
  monthlyGoals: MonthlyGoal[];
  habits: Habit[];
  diary: DiaryEntry[];
  library: LibraryItem[];
  observations: Observation[];
  dark: boolean;
  schemaVersion?: number;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const asArray = <T>(value: unknown): T[] | null => (Array.isArray(value) ? (value as T[]) : null);

const validPriorities: Priority[] = ["low", "medium", "high"];
const validProjectStatuses: ProjectStatus[] = ["planned", "active", "completed", "paused"];
const validWeekStatuses: WeekStatus[] = ["todo", "in-progress", "done"];
const validResourceKinds: Resource["kind"][] = ["paper", "book", "course", "dataset", "tool", "link"];

const isOneOf = <T extends string>(value: unknown, options: T[]): value is T =>
  typeof value === "string" && options.includes(value as T);

const hydrateWeek = (value: unknown): Week | null => {
  if (!isRecord(value)) return null;
  const { id, number, title, topic, goal, status } = value;
  if (
    typeof id !== "number" ||
    typeof number !== "string" ||
    typeof title !== "string" ||
    typeof topic !== "string" ||
    typeof goal !== "string" ||
    !isOneOf(status, validWeekStatuses)
  ) {
    return null;
  }
  return { id, number, title, topic, goal, status };
};

const hydrateLink = (value: unknown): { label: string; href: string } | null => {
  if (!isRecord(value)) return null;
  const { label, href } = value;
  if (typeof label !== "string" || typeof href !== "string") return null;
  const safeHref = safeWebUrl(href);
  if (!safeHref) return null;
  return { label, href: safeHref };
};

const hydrateProject = (value: unknown): Project | null => {
  if (!isRecord(value)) return null;
  const { id, number, name, description, status, priority, progress, tags, links } = value;
  if (
    typeof id !== "string" ||
    typeof number !== "string" ||
    typeof name !== "string" ||
    typeof description !== "string" ||
    !isOneOf(status, validProjectStatuses) ||
    !isOneOf(priority, validPriorities) ||
    typeof progress !== "number" ||
    !Array.isArray(tags) ||
    tags.some((t) => typeof t !== "string") ||
    !Array.isArray(links)
  ) {
    return null;
  }
  const hydratedLinks = links
    .map(hydrateLink)
    .filter((l): l is { label: string; href: string } => l !== null);
  return {
    id,
    number,
    name,
    description,
    status,
    priority,
    progress: Math.max(0, Math.min(100, progress)),
    tags: [...tags],
    links: hydratedLinks,
  };
};

const hydrateNote = (value: unknown): Note | null => {
  if (!isRecord(value)) return null;
  const { id, title, content, date, tags, pinned } = value;
  if (
    typeof id !== "string" ||
    typeof title !== "string" ||
    typeof content !== "string" ||
    typeof date !== "string" ||
    !Array.isArray(tags) ||
    tags.some((t) => typeof t !== "string") ||
    typeof pinned !== "boolean"
  ) {
    return null;
  }
  return { id, title, content, date, tags: [...tags], pinned };
};

const hydrateTask = (value: unknown): Task | null => {
  if (!isRecord(value)) return null;
  const { id, title, done, priority, weekId, due, status, projectId } = value;
  if (
    typeof id !== "string" ||
    typeof title !== "string" ||
    typeof done !== "boolean" ||
    !isOneOf(priority, validPriorities)
  ) {
    return null;
  }
  return {
    id,
    title,
    done,
    priority,
    ...(typeof weekId === "number" ? { weekId } : {}),
    ...(typeof due === "string" ? { due } : {}),
    ...(isOneOf(status, validTaskStatuses) ? { status } : {}),
    ...(typeof projectId === "string" ? { projectId } : {}),
  };
};

const hydrateResource = (value: unknown): Resource | null => {
  if (!isRecord(value)) return null;
  const { id, title, kind, url, note } = value;
  if (
    typeof id !== "string" ||
    typeof title !== "string" ||
    !isOneOf(kind, validResourceKinds)
  ) {
    return null;
  }
  const safeUrl = safeWebUrl(typeof url === "string" ? url : undefined);
  return {
    id,
    title,
    kind,
    ...(safeUrl ? { url: safeUrl } : {}),
    ...(typeof note === "string" ? { note } : {}),
  };
};

const hydrateStage = (value: unknown): RoadmapStage | null => {
  if (!isRecord(value)) return null;
  const { id, title, period, topics, done } = value;
  if (
    typeof id !== "string" ||
    typeof title !== "string" ||
    typeof period !== "string" ||
    !Array.isArray(topics) ||
    topics.some((t) => typeof t !== "string") ||
    typeof done !== "boolean"
  ) {
    return null;
  }
  return { id, title, period, topics: [...topics], done };
};

const hydrateGoal = (value: unknown): MonthlyGoal | null => {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.id !== "string" || typeof v.title !== "string" || typeof v.month !== "string") return null;
  if (typeof v.target !== "number" || typeof v.progress !== "number" || typeof v.done !== "boolean") return null;
  return { id: v.id, title: v.title, month: v.month, target: v.target, progress: v.progress, done: v.done };
};

const hydrateHabit = (value: unknown): Habit | null => {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.id !== "string" || typeof v.title !== "string" || typeof v.createdAt !== "string") return null;
  const days: Record<string, boolean> = {};
  if (v.days && typeof v.days === "object") {
    for (const [k, val] of Object.entries(v.days as Record<string, unknown>)) {
      if (val === true) days[k] = true;
    }
  }
  return { id: v.id, title: v.title, days, createdAt: v.createdAt };
};

const validTaskStatuses: TaskStatus[] = ["todo", "doing", "done"];

const validLibStatuses: LibraryItem["status"][] = ["to-read", "reading", "done"];

export function hydrateDiary(value: unknown): DiaryEntry | null {
  if (!isRecord(value)) return null;
  const { id, date, mood, focus, text, taskIds, weekIds } = value;
  if (
    typeof id !== "string" ||
    typeof date !== "string" ||
    typeof mood !== "number" ||
    typeof focus !== "number" ||
    typeof text !== "string" ||
    !Array.isArray(taskIds) ||
    !Array.isArray(weekIds)
  ) {
    return null;
  }
  return {
    id,
    date,
    text,
    mood: Math.max(1, Math.min(5, mood)),
    focus: Math.max(1, Math.min(5, focus)),
    taskIds: taskIds.filter((x): x is string => typeof x === "string"),
    weekIds: weekIds.filter((x): x is number => typeof x === "number"),
  };
}

export function hydrateLibrary(value: unknown): LibraryItem | null {
  if (!isRecord(value)) return null;
  const { id, title, authors, year, kind, doi, arxiv, url, contested, status, rating, note } = value;
  if (
    typeof id !== "string" ||
    typeof title !== "string" ||
    typeof authors !== "string" ||
    typeof year !== "string" ||
    (kind !== "paper" && kind !== "book") ||
    typeof rating !== "number" ||
    !isOneOf(status, validLibStatuses)
  ) {
    return null;
  }
  const safeUrl = safeWebUrl(typeof url === "string" ? url : undefined);
  return {
    id,
    title,
    authors,
    year,
    kind,
    status,
    rating: Math.max(0, Math.min(5, rating)),
    ...(typeof doi === "string" ? { doi } : {}),
    ...(typeof arxiv === "string" ? { arxiv } : {}),
    ...(safeUrl ? { url: safeUrl } : {}),
    ...(typeof contested === "boolean" ? { contested } : {}),
    ...(typeof note === "string" ? { note } : {}),
  };
}

export function hydrateObs(value: unknown): Observation | null {
  if (!isRecord(value)) return null;
  const { id, date, object, telescope, conditions, result, note } = value;
  if (
    typeof id !== "string" ||
    typeof date !== "string" ||
    typeof object !== "string" ||
    typeof telescope !== "string" ||
    typeof conditions !== "string" ||
    (result !== "úspěch" && result !== "částečně" && result !== "neúspěch")
  ) {
    return null;
  }
  return {
    id,
    date,
    object,
    telescope,
    conditions,
    result,
    ...(typeof note === "string" ? { note } : {}),
  };
}

const hydrateList = <T>(value: unknown, hydrate: (item: unknown) => T | null): T[] | undefined => {
  const items = asArray<unknown>(value);
  if (!items) return undefined;
  const hydrated = items.map(hydrate).filter((item): item is T => item !== null);
  if (items.length > 0 && hydrated.length === 0) return undefined;
  return hydrated;
};

const hydratePersisted = (raw: unknown): Partial<PersistedState> => {
  if (!isRecord(raw)) return {};
  const result: Partial<PersistedState> = {};
  const weeks = hydrateList<Week>(raw.weeks, hydrateWeek);
  if (weeks) result.weeks = weeks;
  const projects = hydrateList<Project>(raw.projects, hydrateProject);
  if (projects) result.projects = projects;
  const notes = hydrateList<Note>(raw.notes, hydrateNote);
  if (notes) result.notes = notes;
  const tasks = hydrateList<Task>(raw.tasks, hydrateTask);
  if (tasks) result.tasks = tasks;
  const resources = hydrateList<Resource>(raw.resources, hydrateResource);
  if (resources) result.resources = resources;
  const roadmap = hydrateList<RoadmapStage>(raw.roadmap, hydrateStage);
  if (roadmap) result.roadmap = roadmap;
  const goals = hydrateList<MonthlyGoal>((raw as Record<string, unknown>).monthlyGoals, hydrateGoal);
  if (goals) result.monthlyGoals = goals;
  const habits = hydrateList<Habit>((raw as Record<string, unknown>).habits, hydrateHabit);
  if (habits) result.habits = habits;
  const diary = hydrateList<DiaryEntry>(raw.diary, hydrateDiary);
  if (diary) result.diary = diary;
  const library = hydrateList<LibraryItem>(raw.library, hydrateLibrary);
  if (library) result.library = library;
  const observations = hydrateList<Observation>(raw.observations, hydrateObs);
  if (observations) result.observations = observations;
  if (typeof (raw as Record<string, unknown>).dark === "boolean") result.dark = (raw as Record<string, unknown>).dark as boolean;
  return result;
};

export const SCHEMA_VERSION = 3;

const PERSISTED_ARRAY_KEYS = ["weeks", "projects", "notes", "tasks", "resources",
  "roadmap", "monthlyGoals", "habits", "diary", "library", "observations"] as const;

const droppedFields = (parsed: unknown, hydrated: Partial<PersistedState>): string[] => {
  if (!isRecord(parsed) || Array.isArray(parsed)) return ["<root>"];
  const dropped: string[] = [];
  for (const k of PERSISTED_ARRAY_KEYS) {
    if (!(k in parsed)) continue;
    const v = parsed[k];
    if (!Array.isArray(v)) { dropped.push(k); continue; }
    const h = hydrated[k];
    if (h === undefined ? v.length > 0 : h.length !== v.length) dropped.push(k);
  }
  if ("dark" in parsed && typeof parsed.dark !== "boolean") dropped.push("dark");
  const sv = parsed.schemaVersion;
  if (typeof sv === "number" && sv > SCHEMA_VERSION) dropped.push("schemaVersion");
  return dropped;
};

const backupKey = (key: string) => `${key}.backup`;

const rotateRawBackup = (key: string, raw: string): boolean => {
  try {
    const prev = localStorage.getItem(backupKey(key));
    if (prev !== null && prev !== raw) {
      try { localStorage.setItem(`${backupKey(key)}.prev`, prev); } catch { /* ignore */ }
    }
    localStorage.setItem(backupKey(key), raw);
    return localStorage.getItem(backupKey(key)) === raw;
  } catch {
    toast.error(useI18n.getState().t("Záloha poškozených dat se nezdařila"), {
      id: "backup-failed",
      description: useI18n.getState().t("Data v úložišti jsou poškozená a nemusí se podařit obnovit. Exportuj si data v Nastavení."),
    });
    return false;
  }
};

const readKey = (key: string): Partial<PersistedState> => {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return {};
  }
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isRecord(parsed) && typeof parsed.schemaVersion === "number" && parsed.schemaVersion > SCHEMA_VERSION) {
      rotateRawBackup(key, raw);
      return {};
    }
    const hydrated = hydratePersisted(parsed);
    if (Object.keys(hydrated).length === 0 || droppedFields(parsed, hydrated).length > 0) {
      rotateRawBackup(key, raw);
    }
    return hydrated;
  } catch {
    rotateRawBackup(key, raw);
    return {};
  }
};

// Migrace v2 -> v3: precteme legacy klic i novy klic, nova data maji prednost.
const readPersisted = (): Partial<PersistedState> => ({
  ...readKey(LEGACY_STORAGE_KEY),
  ...readKey(STORAGE_KEY),
});

const readThemePreference = (): boolean | undefined => {
  try {
    const theme = localStorage.getItem("astrophysics-theme");
    if (theme === "dark") return true;
    if (theme === "light") return false;
  } catch { /* storage unavailable */ }
  return undefined;
};

export const useDashboard = create<DashboardState>()((set) => ({
  ...seedState,
  toggleWeek: (id) =>
    set(
      (state) => ({
        weeks: state.weeks.map((w) =>
          w.id === id ? { ...w, status: nextWeekStatus(w.status) } : w,
        ),
      }),
      false,
    ),
  setWeekStatus: (id, status) =>
    set((state) => ({
      weeks: state.weeks.map((w) => (w.id === id ? { ...w, status } : w)),
    })),
  resetWeeks: () => set({ weeks: seedWeeks.map((w) => ({ ...w, status: "todo" })) }),
  setProjectStatus: (id, status) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, status } : p)),
    })),
  setProjectProgress: (id, progress) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, progress: Math.max(0, Math.min(100, progress)) } : p,
      ),
    })),
  addProject: (p) => set((state) => ({ projects: [...state.projects, p] })),
  addNote: (n) => set((state) => ({ notes: [n, ...state.notes] })),
  updateNote: (id, patch) =>
    set((state) => ({
      notes: state.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    })),
  deleteNote: (id) => set((state) => ({ notes: state.notes.filter((n) => n.id !== id) })),
  togglePin: (id) =>
    set((state) => ({
      notes: state.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)),
    })),
  addTask: (t) => set((state) => ({ tasks: [...state.tasks, t] })),
  toggleTask: (id) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    })),
  deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
  addResource: (r) => set((state) => ({ resources: [r, ...state.resources] })),
  deleteResource: (id) =>
    set((state) => ({ resources: state.resources.filter((r) => r.id !== id) })),
  toggleStage: (id) =>
    set((state) => ({
      roadmap: state.roadmap.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
    })),
  toggleTheme: () => set((state) => ({ dark: !state.dark })),
  moveWeek: (id, dir) =>
    set((state) => {
      const order: WeekStatus[] = ["todo", "in-progress", "done"];
      return {
        weeks: state.weeks.map((w) => {
          if (w.id !== id) return w;
          const i = order.indexOf(w.status);
          const n = Math.max(0, Math.min(order.length - 1, i + dir));
          return { ...w, status: order[n] };
        }),
      };
    }),
  setTaskStatus: (id, status) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, status, done: status === "done" } : t,
      ),
    })),
  setTaskProject: (id, projectId) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...(projectId ? { projectId } : { projectId: undefined }) } : t)),
    })),
  bulkSetTasksDone: (ids, done) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        ids.includes(t.id) ? { ...t, done, status: done ? "done" : taskKanban(t) === "done" ? "todo" : taskKanban(t) } : t,
      ),
    })),
  deleteTasks: (ids) => set((state) => ({ tasks: state.tasks.filter((t) => !ids.includes(t.id)) })),
  importTasks: (incoming) =>
    set((state) => {
      const fresh: Task[] = [];
      for (const t of incoming) {
        if (!t || typeof t.id !== "string" || typeof t.title !== "string") continue;
        // Imported ids are rewritten: an imported "t1" must not look like a seed task.
        fresh.push({
          ...t,
          id: crypto.randomUUID(),
          done: typeof t.done === "boolean" ? t.done : false,
          priority: isOneOf(t.priority, validPriorities) ? t.priority : "medium",
        });
      }
      return { tasks: [...state.tasks, ...fresh] };
    }),
  addGoal: (g) => set((state) => ({ monthlyGoals: [g, ...state.monthlyGoals] })),
  toggleGoal: (id) =>
    set((state) => ({
      monthlyGoals: state.monthlyGoals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)),
    })),
  bumpGoal: (id, by) =>
    set((state) => ({
      monthlyGoals: state.monthlyGoals.map((g) =>
        g.id === id ? { ...g, progress: Math.max(0, g.progress + by), done: g.target > 0 ? g.progress + by >= g.target ? true : g.done : g.done } : g,
      ),
    })),
  deleteGoal: (id) => set((state) => ({ monthlyGoals: state.monthlyGoals.filter((g) => g.id !== id) })),
  addHabit: (h) => set((state) => ({ habits: [h, ...state.habits] })),
  toggleHabitDay: (id, day) =>
    set((state) => ({
      habits: state.habits.map((h) =>
        h.id === id ? { ...h, days: { ...h.days, [day]: !h.days[day] } } : h,
      ),
    })),
  deleteHabit: (id) => set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),
  addDiary: (d) => set((state) => ({ diary: [d, ...state.diary] })),
  deleteDiary: (id) => set((state) => ({ diary: state.diary.filter((d) => d.id !== id) })),
  addLibraryItem: (i) => set((state) => ({ library: [i, ...state.library] })),
  updateLibraryItem: (id, patch) =>
    set((state) => ({
      library: state.library.map((x) => (x.id === id ? { ...x, ...patch } : x)),
    })),
  deleteLibraryItem: (id) =>
    set((state) => ({ library: state.library.filter((x) => x.id !== id) })),
  addObservation: (o) => set((state) => ({ observations: [o, ...state.observations] })),
  deleteObservation: (id) =>
    set((state) => {
      // Backups may have repeated IDs. An ambiguous deletion must be a no-op.
      const observations = state.observations.filter((o) => o.id !== id);
      return observations.length === state.observations.length - 1 ? { observations } : state;
    }),
}));

const persistNow = (state: DashboardState): boolean => {
  try {
    const payload: PersistedState = {
      weeks: state.weeks,
      projects: state.projects,
      notes: state.notes,
      tasks: state.tasks,
      resources: state.resources,
      roadmap: state.roadmap,
      monthlyGoals: state.monthlyGoals,
      habits: state.habits,
      diary: state.diary,
      library: state.library,
      observations: state.observations,
      dark: state.dark,
      schemaVersion: SCHEMA_VERSION,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    try { localStorage.removeItem(LEGACY_STORAGE_KEY); } catch { /* ignore */ }
    return true;
  } catch {
    toast.error(useI18n.getState().t("Změny se nepodařilo uložit"), {
      id: "persist-failed",
      description: useI18n.getState().t("Úložiště je plné nebo zakázané. Exportuj si data v Nastavení."),
    });
    return false;
  }
};

// Debounce zapisu do localStorage (150 ms) — omezuje IO pri rychlych zmenach stavu.
let persistTimer: ReturnType<typeof setTimeout> | null = null;
let pendingState: DashboardState | null = null;
let applyingExternal = false;
let persistRetryAttempt = 0;
const PERSIST_RETRY_MAX_ATTEMPTS = 5;
const schedulePersist = (delay: number) => {
  persistTimer = setTimeout(() => {
    persistTimer = null;
    if (!pendingState) return;
    if (persistNow(pendingState)) {
      pendingState = null;
      persistRetryAttempt = 0;
      return;
    }
    if (persistRetryAttempt >= PERSIST_RETRY_MAX_ATTEMPTS) return;
    const retryDelay = Math.min(1000 * 2 ** persistRetryAttempt, 30_000);
    persistRetryAttempt += 1;
    schedulePersist(retryDelay);
  }, delay);
};
const persist = (state: DashboardState) => {
  if (applyingExternal) return;
  pendingState = state;
  if (persistTimer) return;
  persistRetryAttempt = 0;
  schedulePersist(150);
};

export function flushPendingPersist(): boolean {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  if (!pendingState) return true;
  const ok = persistNow(pendingState);
  if (ok) pendingState = null;
  return ok;
}

let storeInitialized = false;
let unsubscribe: (() => void) | null = null;

export const initStore = (): void => {
  if (storeInitialized) return;
  storeInitialized = true;
  // Lazy seed inicializace: zahrej cache, aby prvni cteni bylo levne a jednorazove.
  void getSeedData();
  const persisted = readPersisted();
  const themePreference = readThemePreference();
  useDashboard.setState({
    ...persisted,
    ...(themePreference === undefined ? {} : { dark: themePreference }),
  });
  if (unsubscribe) unsubscribe();
  unsubscribe = useDashboard.subscribe(persist);
  if (typeof window !== "undefined") {
    const flush = () => {
      if (persistTimer) {
        clearTimeout(persistTimer);
        persistTimer = null;
      }
      if (pendingState && persistNow(pendingState)) pendingState = null;
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
    window.addEventListener("storage", (event) => {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === null) {
        if (pendingState) return;
        applyingExternal = true;
        useDashboard.setState(defaultPersistedState());
        queueMicrotask(() => {
          applyingExternal = false;
        });
        return;
      }
      if (!event.newValue) return;
      try {
        const parsed: unknown = JSON.parse(event.newValue);
        if (isRecord(parsed) && typeof parsed.schemaVersion === "number" && parsed.schemaVersion > SCHEMA_VERSION) return;
        const incoming = hydratePersisted(parsed);
        if (pendingState) return;
        if (Object.keys(incoming).length === 0) return;
        applyingExternal = true;
        useDashboard.setState(incoming);
        queueMicrotask(() => {
          applyingExternal = false;
        });
      } catch {
        return;
      }
    });
  }
  if (typeof navigator !== "undefined" && navigator.storage?.persist) {
    void navigator.storage.persist().catch(() => {});
  }
};


/** Plny export stavu jako JSON retezec (backup v Nastaveni). */
export function exportState(): string {
  const s = useDashboard.getState();
  const payload: PersistedState = {
    weeks: s.weeks,
    projects: s.projects,
    notes: s.notes,
    tasks: s.tasks,
    resources: s.resources,
    roadmap: s.roadmap,
    monthlyGoals: s.monthlyGoals,
    habits: s.habits,
    diary: s.diary,
    library: s.library,
    observations: s.observations,
    dark: s.dark,
    schemaVersion: SCHEMA_VERSION,
  };
  return JSON.stringify(payload, null, 2);
}

export interface ImportResult {
  ok: boolean;
  error?: string;
  dropped?: string[];
}

/** Obnova stavu z JSON (validovano pres hydrataci). */
export function importState(json: string, options?: { replace?: boolean; backup?: boolean; backupErrorKey?: string }): ImportResult {
  try {
    const parsed: unknown = JSON.parse(json);
    if (!isRecord(parsed)) return { ok: false, error: "Soubor neobsahuje objekt se stavem." };
    if (typeof parsed.schemaVersion === "number" && parsed.schemaVersion > SCHEMA_VERSION)
      return { ok: false, error: "Soubor pochází z novější verze aplikace. Aktualizuj aplikaci a zkus to znovu." };
    const data = hydratePersisted(parsed);
    if (Object.keys(data).length === 0)
      return { ok: false, error: "Neplatný formát souboru: žádná rozpoznaná data." };
    if (data.notes && new Set(data.notes.map((note) => note.id)).size !== data.notes.length)
      return { ok: false, error: "Záloha obsahuje více poznámek se stejným ID. Místní data zůstala beze změny." };
    if (options?.backup !== false && !backupBeforeRestore())
      return { ok: false, error: options?.backupErrorKey ?? "Zálohu aktuálních dat před importem se nepodařilo uložit. Import byl zrušen." };
    useDashboard.setState(options?.replace ? { ...emptyPersistedState(), ...data } : data);
    const dropped = droppedFields(parsed, data);
    return dropped.length > 0 ? { ok: true, dropped } : { ok: true };
  } catch {
    return { ok: false, error: "Import se nezdařil: soubor není platný JSON." };
  }
}

/** True, kdyz je v ulozisti zaloha .pre-restore k dispozici. */
export function hasRestoreBackup(): boolean {
  try {
    return localStorage.getItem(PRE_RESTORE_KEY) !== null;
  } catch {
    return false;
  }
}

/** Obnova dat ze zalohy .pre-restore pres bezny import (validace JSON + hydratace). */
export function restoreBackup(): ImportResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(PRE_RESTORE_KEY);
  } catch {
    return { ok: false, error: "Zálohu se nepodařilo načíst." };
  }
  if (!raw) return { ok: false, error: "Žádná záloha k obnovení není k dispozici." };
  try {
    JSON.parse(raw);
  } catch {
    return { ok: false, error: "Záloha je poškozená a nelze ji obnovit." };
  }
  const wasApplyingExternal = applyingExternal;
  const result = importState(raw, { replace: true, backup: false });
  if (result.ok && wasApplyingExternal) {
    queueMicrotask(() => { if (!applyingExternal) persist(useDashboard.getState()); });
  }
  return result;
}

const emptyPersistedState = (): PersistedState => ({
  weeks: [], projects: [], notes: [], tasks: [], resources: [], roadmap: [],
  monthlyGoals: [], habits: [], diary: [], library: [], observations: [], dark: true,
});

const defaultPersistedState = (): PersistedState => ({
  weeks: seedWeeks.map((w) => ({ ...w })),
  projects: seedProjects.map((p) => ({ ...p, tags: [...p.tags], links: [...p.links] })),
  notes: seedNotes.map((n) => ({ ...n, tags: [...n.tags] })),
  tasks: seedTasks.map((t) => ({ ...t })),
  resources: seedResources.map((r) => ({ ...r })),
  roadmap: seedRoadmap.map((s) => ({ ...s, topics: [...s.topics] })),
  monthlyGoals: [],
  habits: [],
  diary: [],
  library: seedLibrary.map((l) => ({ ...l })),
  observations: [],
  dark: true,
});

const PRE_RESTORE_KEY = `${STORAGE_KEY}.pre-restore`;

/** Zaloha lokalniho stavu pred obnovou ze serveru; true jen pri overenem zapisu. */
export function backupBeforeRestore(): boolean {
  try {
    const raw = exportState();
    localStorage.setItem(PRE_RESTORE_KEY, raw);
    return localStorage.getItem(PRE_RESTORE_KEY) === raw;
  } catch {
    return false;
  }
}

const hashRaw = (raw: string): number => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
};

const writeVerifiedPreRestoreBackup = (): boolean => {
  const key = PRE_RESTORE_KEY;
  try {
    const raw = exportState();
    localStorage.setItem(key, raw);
    const readBack = localStorage.getItem(key);
    if (readBack === null || readBack !== raw || hashRaw(readBack) !== hashRaw(raw)) return false;
    return isRecord(JSON.parse(readBack));
  } catch {
    return false;
  }
};

const RESET_KEYS: string[] = [
  STORAGE_KEY, LEGACY_STORAGE_KEY,
  backupKey(STORAGE_KEY), backupKey(LEGACY_STORAGE_KEY),
  `${backupKey(STORAGE_KEY)}.prev`, `${backupKey(LEGACY_STORAGE_KEY)}.prev`,
  `${LEGACY_STORAGE_KEY}.pre-restore`,
  "astrophysics-theme",
  "astrophysics.srs.v1",
  "astrophysics.srs.v1.corrupt",
  "astrophysics-study-activity-v1",
  "astrophysics-focus-timer-v1",
];

export interface ResetResult {
  ok: boolean;
  removed: string[];
  failed: string[];
  error?: string;
}

/** Overene zalohuje stav do .pre-restore, smaze perzistenci (v2+v3) a vrati store do vychoziho stavu. */
export function resetAll(): ResetResult {
  if (!writeVerifiedPreRestoreBackup()) {
    return {
      ok: false,
      removed: [],
      failed: [],
      error: "Zálohu dat před resetem se nepodařilo ověřit. Reset byl zrušen.",
    };
  }
  persistRetryAttempt = 0;
  if (persistTimer) { clearTimeout(persistTimer); persistTimer = null; }
  pendingState = null;
  const removed: string[] = [];
  const failed: string[] = [];
  for (const key of RESET_KEYS) {
    try {
      localStorage.removeItem(key);
      removed.push(key);
    } catch {
      failed.push(key);
    }
  }
  if (failed.length > 0) {
    return {
      ok: false,
      removed,
      failed,
      error: "Některá data se nepodařilo smazat. Reset není dokončený.",
    };
  }
  applyingExternal = true;
  useDashboard.setState(defaultPersistedState());
  queueMicrotask(() => { applyingExternal = false; });
  return { ok: true, removed, failed };
}
