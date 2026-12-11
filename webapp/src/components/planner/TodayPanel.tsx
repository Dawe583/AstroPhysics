import { memo } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor } from "@/lib/utils";
import { useDashboard } from "@/store";
import { NeuCard } from "@/components/ui";
import { quoteOfDay } from "@/lib/planner/quotes";
import { continueStudyHref } from "@/lib/planner/studyNavigation";
import { FocusTimer } from "./FocusTimer";
import { PlayCircle, CrosshairIcon, ArrowRight } from "@/lib/icons";

function TodayPanelInner() {
  const weeks = useDashboard((s) => s.weeks);
  const tasks = useDashboard((s) => s.tasks);
  const toggleTask = useDashboard((s) => s.toggleTask);
  const openCount = useDashboard((s) => s.tasks.filter((t) => !t.done).length);
  const language = useI18n((s) => s.language);
  const t = useI18n((s) => s.t);
  const today = format(new Date(), "yyyy-MM-dd");
  const todayTasks = tasks.filter((t) => !t.done && (!t.due || t.due <= today)).slice(0, 5);
  const overdue = tasks.filter((t) => t.due && !t.done && t.due < today);
  const dateStr = format(new Date(), "EEEE d. MMMM", { locale: dateLocaleFor(language) });
  const quote = quoteOfDay();

  return (
    <NeuCard variant="raised-lg" className="p-8">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("DNES — {date}", { date: dateStr })}</p>
      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div>
          <h2 className="mb-2 flex items-center gap-2 text-sm font-bold"><CrosshairIcon size={16} /> {t("Dnešní úkoly")} ({openCount} {t("otevřeno")})</h2>
          {tasks.some((task) => /^t[1-6]$/.test(task.id)) && (
            <p className="mb-2 text-xs text-[var(--nm-muted)]">{t("Obsahuje ukázkové úkoly — smaž je a přidej vlastní.")}</p>
          )}
          {overdue.length > 0 && (
            <p className="mb-2 rounded-lg bg-[var(--nm-tone-red-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--nm-tone-red)]">
              {t("Po termínu: {count} — doplň je přednostně", { count: String(overdue.length) })}
            </p>
          )}
          {todayTasks.length === 0 ? (
            <p className="text-xs text-[var(--nm-muted)]">{t("Nic naléhavého. Přidej úkol nebo pokračuj ve studiu.")}</p>
          ) : (
            <ul className="space-y-1.5">
              {todayTasks.map((task) => (
                <li key={task.id} className="flex items-center gap-2 text-sm">
                  <button type="button" onClick={() => toggleTask(task.id)} className="nm-inset-sm h-5 w-5 shrink-0 rounded" title={t("Splnit")} aria-label={task.done ? t("Znovu otevřít úkol {title}", { title: task.title }) : t("Splnit úkol {title}", { title: task.title })} aria-pressed={task.done} />
                  <span className="min-w-0 flex-1 truncate">{task.title}</span>
                  {task.due && task.due < today && <span className="text-[10px] font-bold text-[var(--nm-tone-red)]">{t("PO TERMÍNU")}</span>}
                </li>
              ))}
            </ul>
          )}
          <Link to="/tasks" className="nm-btn mt-3 inline-flex min-h-[44px] items-center gap-1.5 px-4 py-2 text-[13px] font-medium">{t("Otevřít úkoly")} <ArrowRight size={17} weight="bold" aria-hidden="true" /></Link>
        </div>
        <div>
          <FocusTimer compact />
        </div>
        <div className="flex flex-col gap-3">
          <blockquote className="nm-inset-sm rounded-xl p-4 text-sm italic text-[var(--nm-text)]">„{quote}“<div className="mt-1 text-[10px] not-italic text-[var(--nm-muted)]">{t("myšlenka dne")}</div></blockquote>
          <Link to={continueStudyHref(weeks)} className="nm-btn nm-btn-primary inline-flex min-h-[44px] items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-semibold"><PlayCircle size={17} weight="bold" aria-hidden="true" />{t("Rychlý start: pokračovat ve studiu")}</Link>
        </div>
      </div>
    </NeuCard>
  );

}

export const TodayPanel = memo(TodayPanelInner);
