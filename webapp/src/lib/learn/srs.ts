/**
 * Zjednodusene SM-2 (port SLReviewStore lite): due / streak / mastered v localStorage.
 * Hodnoceni: Again / Hard / Good / Easy.
 */

export type SrsGrade = "again" | "hard" | "good" | "easy";

export interface SrsState {
  ease: number; // faktor lehkosti, start 2.5
  intervalDays: number; // aktualni interval
  dueAt: number; // timestamp ms, kdy je karta znovu splatna
  reps: number; // pocet uspesnych opakovani v rade
}

export interface SrsStore {
  cards: Record<string, SrsState>;
  lastDay: string | null; // "YYYY-MM-DD" posledniho hodnoceni
  streakDays: number;
  reviewCount: number;
}

export const MASTERED_INTERVAL_DAYS = 21;
const STORAGE_KEY = "astrophysics.srs.v1";

const DAY_MS = 24 * 3600 * 1000;

function todayKey(now = Date.now()): string {
  const d = new Date(now);
  const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return m;
}

function yesterdayKey(now = Date.now()): string {
  return todayKey(now - DAY_MS);
}

export function emptySrsStore(): SrsStore {
  return { cards: {}, lastDay: null, streakDays: 0, reviewCount: 0 };
}

export function loadSrsStore(): SrsStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptySrsStore();
    const parsed = JSON.parse(raw) as Partial<SrsStore>;
    if (!parsed || typeof parsed !== "object" || !parsed.cards) return emptySrsStore();
    return {
      cards: parsed.cards as Record<string, SrsState>,
      lastDay: typeof parsed.lastDay === "string" ? parsed.lastDay : null,
      streakDays: typeof parsed.streakDays === "number" ? parsed.streakDays : 0,
      reviewCount: typeof parsed.reviewCount === "number" ? parsed.reviewCount : 0,
    };
  } catch {
    return emptySrsStore();
  }
}

export function saveSrsStore(store: SrsStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // uloziste nedostupne — plan ignoruje chybu, schedule zustane v pameti
  }
}

function defaultState(): SrsState {
  return { ease: 2.5, intervalDays: 0, dueAt: 0, reps: 0 };
}

export function cardState(store: SrsStore, id: string): SrsState {
  return store.cards[id] ?? defaultState();
}

/** Je karta splatna? Nove (nezname) karty jsou splatne vzdy. */
export function isDue(store: SrsStore, id: string, now = Date.now()): boolean {
  const s = store.cards[id];
  if (!s) return true;
  return s.dueAt <= now;
}

export function countDue(store: SrsStore, ids: string[], now = Date.now()): number {
  return ids.filter((id) => isDue(store, id, now)).length;
}

export function masteredCount(store: SrsStore, ids: string[]): number {
  return ids.filter((id) => {
    const s = store.cards[id];
    return !!s && s.reps > 0 && s.intervalDays >= MASTERED_INTERVAL_DAYS;
  }).length;
}

/**
 * Ohodnoti kartu a vrati novy store (immutable update).
 * Again: reps=0, interval 0 (splatna hned). Hard/Good/Easy: SM-2 kroky 1/6/ease*dny.
 */
export function gradeCard(store: SrsStore, id: string, grade: SrsGrade, now = Date.now()): SrsStore {
  const prev = cardState(store, id);
  let next: SrsState;
  if (grade === "again") {
    next = { ease: Math.max(1.3, prev.ease - 0.2), intervalDays: 0, dueAt: now, reps: 0 };
  } else {
    let ease = prev.ease;
    if (grade === "hard") ease = Math.max(1.3, ease - 0.15);
    if (grade === "easy") ease = ease + 0.15;
    const reps = prev.reps + 1;
    let interval: number;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 6;
    else interval = Math.round(prev.intervalDays * ease);
    if (grade === "hard") interval = Math.max(1, Math.round(interval * 0.8));
    next = { ease, intervalDays: interval, dueAt: now + interval * DAY_MS, reps };
  }
  const today = todayKey(now);
  let { streakDays, lastDay } = store;
  if (lastDay !== today) {
    streakDays = lastDay === yesterdayKey(now) ? streakDays + 1 : 1;
    lastDay = today;
  }
  return {
    cards: { ...store.cards, [id]: next },
    lastDay,
    streakDays,
    reviewCount: store.reviewCount + 1,
  };
}

export function resetSrs(): SrsStore {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignoruj
  }
  return emptySrsStore();
}
