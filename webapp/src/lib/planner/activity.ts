import { format, subDays, parseISO, differenceInCalendarDays } from "date-fns";

const KEY = "astrophysics-study-activity-v1";

function todayKey(d = new Date()): string {
  return format(d, "yyyy-MM-dd");
}

export function readActivity(): Record<string, number> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const v = JSON.parse(raw) as unknown;
    if (v && typeof v === "object") return v as Record<string, number>;
    return {};
  } catch {
    return {};
  }
}

export function logStudyActivity(n = 1): void {
  try {
    const a = readActivity();
    const k = todayKey();
    a[k] = (a[k] ?? 0) + n;
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch { /* noop */ }
}

/** Pocet po sobe jdoucich dnu se zaznamem (vcetne dneska / vcera). */
export function currentStreak(): number {
  const a = readActivity();
  let streak = 0;
  let cursor = new Date();
  if (!a[todayKey(cursor)]) cursor = subDays(cursor, 1);
  while (a[todayKey(cursor)] > 0) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }
  return streak;
}

/** Poslednich N dnu pro heatmapu: [{date, count}] */
export function lastNDays(n = 84): { date: string; count: number }[] {
  const a = readActivity();
  const out: { date: string; count: number }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = subDays(now, i);
    const k = todayKey(d);
    out.push({ date: k, count: a[k] ?? 0 });
  }
  return out;
}

export function isActiveDay(iso: string): boolean {
  try {
    return differenceInCalendarDays(new Date(), parseISO(iso)) >= 0;
  } catch {
    return true;
  }
}
