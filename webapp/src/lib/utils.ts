import { format, parseISO } from "date-fns";
import { cs, enGB } from "date-fns/locale";

export function localeTagFor(language: string): string {
  return language === "en" ? "en-GB" : "cs-CZ";
}

export function dateLocaleFor(language: string) {
  return language === "en" ? enGB : cs;
}

/** Kalendářní den zařízení pro datumová pole, nikoli datum okamžiku v UTC. */
export function localToday(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

export function percent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export function pluralWord(language: string, count: number, forms: PluralForms): string {
  const rule = new Intl.PluralRules(language).select(count);
  return forms[rule] ?? forms.other;
}

export function isOverdue(iso?: string): boolean {
  if (!iso) return false;
  try {
    return format(parseISO(iso), "yyyy-MM-dd") < format(new Date(), "yyyy-MM-dd");
  } catch {
    return false;
  }
}

export function safeWebUrl(u: string | undefined | null): string | null {
  if (!u) return null;
  const trimmed = u.trim();
  if (trimmed.startsWith("/")) {
    try {
      const safeOrigin = "https://safe-web-url.invalid";
      return new URL(trimmed, safeOrigin).origin === safeOrigin ? trimmed : null;
    } catch {
      return null;
    }
  }
  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export function download(filename: string, data: unknown): void {
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch {
    return;
  }
}
