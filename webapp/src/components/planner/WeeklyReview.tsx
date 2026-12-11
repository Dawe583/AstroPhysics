import { memo, useState } from "react";
import { addDays, format, startOfWeek } from "date-fns";
import { EmptyState, NeuCard } from "@/components/ui";
import type { Task } from "@/lib/types";
import { useI18n } from "@/lib/i18n/store";
import { SuccessBurst } from "./SuccessBurst";

function WeeklyReviewInner({ tasks }: { tasks: Task[] }) {
  const { t } = useI18n();
  const [date, setDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const start = startOfWeek(new Date(`${date}T12:00:00`), { weekStartsOn: 1 });
  const end = addDays(start, 6);
  const from = format(start, "yyyy-MM-dd");
  const to = format(end, "yyyy-MM-dd");
  const weeklyTasks = tasks.filter((task) => task.due && task.due >= from && task.due <= to);
  const done = weeklyTasks.filter((task) => task.done).length;
  const allDone = weeklyTasks.length > 0 && done === weeklyTasks.length;
  const [celebrate, setCelebrate] = useState(false);
  const [allDoneSeen, setAllDoneSeen] = useState(allDone);

  if (allDoneSeen !== allDone) {
    setAllDoneSeen(allDone);
    setCelebrate(allDone);
  }

  return (
    <NeuCard variant="raised-sm" className="mb-6 p-5" ariaLabel={t("Týdenní ohlédnutí")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("Týdenní ohlédnutí")}</h2>
        <label className="flex flex-wrap items-center gap-2 text-sm">
          {t("Den v týdnu")}
          <input
            type="date"
            value={date}
            onChange={(event) => {
              if (event.target.value && event.target.validity.valid) setDate(event.target.value);
            }}
            className="nm-input min-h-11 px-3 py-2 text-sm"
          />
        </label>
      </div>
      <p className="mt-2 text-sm">
        {format(start, "d. M. yyyy")} – {format(end, "d. M. yyyy")}
      </p>
      <p className="mt-1 text-xs text-[var(--nm-muted)]">
        {t("Úkoly podle termínu, pondělí až neděle. Stav splnění je aktuální; datum dokončení neevidujeme. Úkoly bez termínu nejsou zahrnuté.")}
      </p>
      <div aria-live="polite" aria-atomic="true" className="mt-4">
        {weeklyTasks.length === 0 ? (
          <EmptyState text={t("Pro tento týden nemáš úkoly s termínem. Přidej úkol s termínem nebo vyber jiný týden.")} />
        ) : (
          <>
            <div className="relative pr-8">
              <p className="text-sm font-semibold">
                {t("Splněno: {done} z {total} · Otevřené: {open}", { done: String(done), total: String(weeklyTasks.length), open: String(weeklyTasks.length - done) })}
              </p>
              <SuccessBurst active={celebrate} className="right-0 top-0" />
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {weeklyTasks.map((task) => (
                <li key={task.id} className="flex flex-wrap justify-between gap-2">
                  <span className="min-w-0 break-words">{task.title}</span>
                  <span className="text-[var(--nm-muted)]">{task.done ? t("Splněno") : t("Otevřené")}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold">{t("Otázky k zamyšlení")}</summary>
        <ul className="mt-2 list-inside list-disc space-y-1 text-[var(--nm-muted)]">
          <li>{t("Co se podařilo a co ti pomohlo?")}</li>
          <li>{t("Co bránilo dokončení otevřených úkolů?")}</li>
          <li>{t("Jaký jeden krok si naplánuješ na příští týden?")}</li>
        </ul>
      </details>
    </NeuCard>
  );

}

export const WeeklyReview = memo(WeeklyReviewInner);
