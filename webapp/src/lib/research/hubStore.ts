import type { DiaryEntry, LibraryItem, LibraryStatus, Observation } from "./types";

/**
 * Knowledge-Hub shim po PHASE1 merge (2026-09-14).
 * Slicy diary/library/observations ziji v hlavnim storu useDashboard
 * (perzistence pod klicem astrophysics-dashboard-v3, migrace z v2).
 * Tento soubor ponechan pro zpetnou kompatibilitu importu.
 */
export {
  useDashboard as useKnowledgeHub,
  initStore as initKnowledgeHub,
  hydrateDiary,
  hydrateLibrary,
  hydrateObs,
} from "@/store/useDashboard";

export interface KnowledgeHubState {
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

export type { DiaryEntry, LibraryItem, LibraryStatus, Observation };
