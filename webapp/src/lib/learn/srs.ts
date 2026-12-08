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
  updatedAt: number; // timestamp posledni upravy karty (merge napric taby)
}

export interface SrsStore {
  cards: Record<string, SrsState>;
  lastDay: string | null; // "YYYY-MM-DD" posledniho hodnoceni
  streakDays: number;
  reviewCount: number;
  updatedAt: number;
}

export const MASTERED_INTERVAL_DAYS = 21;
export const SRS_STORAGE_KEY = "astrophysics.srs.v1";
export const SRS_CORRUPT_BACKUP_KEY = "astrophysics.srs.v1.corrupt";

const DAY_MS = 24 * 3600 * 1000;

function todayKey(now = Date.now()): string {
  const d = new Date(now);
  const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return m;
}

function yesterdayKey(now = Date.now()): string {
  const d = new Date(now);
  return todayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1).getTime());
}

export function currentStreak(store: SrsStore, now = Date.now()): number {
  if (!store.lastDay || !Number.isFinite(store.streakDays) || store.streakDays <= 0) return 0;
  const today = todayKey(now);
  if (store.lastDay === today || store.lastDay === yesterdayKey(now)) return store.streakDays;
  return 0;
}

export function emptySrsStore(): SrsStore {
  return { cards: {}, lastDay: null, streakDays: 0, reviewCount: 0, updatedAt: 0 };
}

function sanitizeCards(input: unknown): Record<string, SrsState> {
  const out: Record<string, SrsState> = {};
  if (!input || typeof input !== "object") return out;
  for (const [id, raw] of Object.entries(input as Record<string, unknown>)) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const num = (v: unknown, d: number, min: number): number => (typeof v === "number" && Number.isFinite(v) && v >= min ? v : d);
    out[id] = { ease: num(r.ease, 2.5, 1.3), intervalDays: num(r.intervalDays, 0, 0), dueAt: num(r.dueAt, 0, 0), reps: num(r.reps, 0, 0), updatedAt: num(r.updatedAt, 0, 0) };
  }
  return out;
}

function backupCorruptSrs(raw: string | null): void {
  if (raw === null) return;
  try {
    localStorage.setItem(SRS_CORRUPT_BACKUP_KEY, raw);
  } catch {
    return;
  }
}

export function loadSrsStore(): SrsStore {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return emptySrsStore();
    const parsed = JSON.parse(raw) as Partial<SrsStore>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)
        || !parsed.cards || typeof parsed.cards !== "object" || Array.isArray(parsed.cards)) {
      backupCorruptSrs(raw);
      return emptySrsStore();
    }
    return {
      cards: sanitizeCards(parsed.cards),
      lastDay: typeof parsed.lastDay === "string" ? parsed.lastDay : null,
      streakDays: typeof parsed.streakDays === "number" && Number.isFinite(parsed.streakDays) && parsed.streakDays > 0 ? parsed.streakDays : 0,
      reviewCount: typeof parsed.reviewCount === "number" && Number.isFinite(parsed.reviewCount) && parsed.reviewCount >= 0 ? parsed.reviewCount : 0,
      updatedAt: typeof parsed.updatedAt === "number" && Number.isFinite(parsed.updatedAt) && parsed.updatedAt >= 0 ? parsed.updatedAt : 0,
    };
  } catch {
    backupCorruptSrs(raw);
    return emptySrsStore();
  }
}

export function saveSrsStore(store: SrsStore): boolean {
  try {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function mergeSrsStores(a: SrsStore, b: SrsStore): SrsStore {
  const cards: Record<string, SrsState> = {};
  for (const id of new Set([...Object.keys(a.cards), ...Object.keys(b.cards)])) {
    const ca = a.cards[id];
    const cb = b.cards[id];
    if (!ca) { cards[id] = cb as SrsState; continue; }
    if (!cb) { cards[id] = ca; continue; }
    cards[id] = cb.updatedAt > ca.updatedAt ? cb : ca;
  }
  const newer = b.updatedAt > a.updatedAt ? b : a;
  return {
    cards,
    lastDay: newer.lastDay,
    streakDays: newer.streakDays,
    reviewCount: Math.max(a.reviewCount, b.reviewCount),
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  };
}

function defaultState(): SrsState {
  return { ease: 2.5, intervalDays: 0, dueAt: 0, reps: 0, updatedAt: 0 };
}

export function cardState(store: SrsStore, id: string): SrsState {
  const s = store.cards[id];
  if (!s) return defaultState();
  const num = (v: number, d: number, min: number): number => (Number.isFinite(v) && v >= min ? v : d);
  return { ease: num(s.ease, 2.5, 1.3), intervalDays: num(s.intervalDays, 0, 0), dueAt: num(s.dueAt, 0, 0), reps: num(s.reps, 0, 0), updatedAt: num(s.updatedAt, 0, 0) };
}

/** Je karta splatna? Nove (nezname) karty jsou splatne vzdy. */
export function isDue(store: SrsStore, id: string, now = Date.now()): boolean {
  const s = store.cards[id];
  if (!s) return true;
  return Number.isFinite(s.dueAt) && s.dueAt <= now;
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
    next = { ease: Math.max(1.3, prev.ease - 0.2), intervalDays: 0, dueAt: now, reps: 0, updatedAt: now };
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
    next = { ease, intervalDays: interval, dueAt: now + interval * DAY_MS, reps, updatedAt: now };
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
    updatedAt: now,
  };
}

export function resetSrs(): { store: SrsStore; ok: boolean } {
  try {
    localStorage.removeItem(SRS_STORAGE_KEY);
    return { store: emptySrsStore(), ok: true };
  } catch {
    return { store: emptySrsStore(), ok: false };
  }
}
