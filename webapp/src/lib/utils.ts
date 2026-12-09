import { format, parseISO } from "date-fns";
import { cs } from "date-fns/locale";

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

export function percent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export function formatCzechDate(iso: string): string {
  try {
    return format(parseISO(iso), "d. MMMM yyyy", { locale: cs });
  } catch {
    return iso;
  }
}

export function isOverdue(iso?: string): boolean {
  if (!iso) return false;
  try {
    return format(parseISO(iso), "yyyy-MM-dd") < format(new Date(), "yyyy-MM-dd");
  } catch {
    return false;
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
