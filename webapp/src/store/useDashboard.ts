import { create } from "zustand";
import type {
  Week,
  WeekStatus,
  Project,
  ProjectStatus,
  Note,
  Task,
  Resource,
  RoadmapStage,
  Priority,
} from "@/lib/types";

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
}

const STORAGE_KEY = "astrophysics-dashboard-v2";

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

const seedState: DashboardState = {
  weeks: seedWeeks,
  projects: seedProjects,
  notes: seedNotes,
  tasks: seedTasks,
  resources: seedResources,
  roadmap: seedRoadmap,
  dark: false,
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
  dark: boolean;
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
  return { label, href };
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
  const { id, title, done, priority, weekId, due } = value;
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
  return {
    id,
    title,
    kind,
    ...(typeof url === "string" ? { url } : {}),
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

const hydratePersisted = (raw: unknown): Partial<PersistedState> => {
  if (!isRecord(raw)) return {};
  const result: Partial<PersistedState> = {};
  const weeks = asArray<Week>(raw.weeks);
  if (weeks) result.weeks = weeks.map(hydrateWeek).filter((w): w is Week => w !== null);
  const projects = asArray<Project>(raw.projects);
  if (projects) result.projects = projects.map(hydrateProject).filter((p): p is Project => p !== null);
  const notes = asArray<Note>(raw.notes);
  if (notes) result.notes = notes.map(hydrateNote).filter((n): n is Note => n !== null);
  const tasks = asArray<Task>(raw.tasks);
  if (tasks) result.tasks = tasks.map(hydrateTask).filter((t): t is Task => t !== null);
  const resources = asArray<Resource>(raw.resources);
  if (resources)
    result.resources = resources.map(hydrateResource).filter((r): r is Resource => r !== null);
  const roadmap = asArray<RoadmapStage>(raw.roadmap);
  if (roadmap) result.roadmap = roadmap.map(hydrateStage).filter((s): s is RoadmapStage => s !== null);
  if (typeof raw.dark === "boolean") result.dark = raw.dark;
  return result;
};

const readPersisted = (): Partial<PersistedState> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return hydratePersisted(JSON.parse(raw));
  } catch {
    return {};
  }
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
}));

const persist = (state: DashboardState) => {
  try {
    const payload: PersistedState = {
      weeks: state.weeks,
      projects: state.projects,
      notes: state.notes,
      tasks: state.tasks,
      resources: state.resources,
      roadmap: state.roadmap,
      dark: state.dark,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    return;
  }
};

let storeInitialized = false;
let unsubscribe: (() => void) | null = null;

export const initStore = (): void => {
  if (storeInitialized) return;
  storeInitialized = true;
  const persisted = readPersisted();
  useDashboard.setState(persisted);
  if (unsubscribe) unsubscribe();
  unsubscribe = useDashboard.subscribe(persist);
};
