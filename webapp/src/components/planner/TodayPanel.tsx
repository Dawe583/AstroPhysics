import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { useLocalDay } from "@/hooks/useLocalDay";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor } from "@/lib/utils";
import { useDashboard } from "@/store";
import { quoteOfDay } from "@/lib/planner/quotes";
import { TaskDue } from "./TaskDue";
import { FocusTimer } from "./FocusTimer";
import { ArrowRight, Check } from "@/lib/icons";

function TodayPanelInner({ studyHref }: { studyHref: string }) {
  const tasks = useDashboard(s => s.tasks);
  const toggleTask = useDashboard(s => s.toggleTask);
  const { t, language } = useI18n();
  const en = language === "en";
  const [later, setLater] = useState(false);
  const day = useLocalDay();
  const today = format(day, "yyyy-MM-dd");
  const locale = dateLocaleFor(language);
  const dateStr = format(day, en ? "EEEE, MMMM d" : "EEEE d. MMMM", { locale });
  const open = tasks.filter(task => !task.done);
  // Retain the original dashboard queue order and five-item limit. Only the
  // separate future view sorts by the date entered by the user.
  const queue = open.filter(task => !task.due || task.due <= today);
  const future = open.filter(task => task.due && task.due > today)
    .sort((a, b) => String(a.due).localeCompare(String(b.due)));
  const overdue = queue.filter(task => task.due && task.due < today);
  const entries = later ? future : queue;
  const quote = quoteOfDay();

  return (
    <section className="daily-spread">
      <div className="daily-agenda">
        <time dateTime={today} className="atlas-kicker">{t("DNES — {date}", { date: dateStr })}</time>
        <div className="daily-agenda-title">
          <h2>{later ? (en ? "Upcoming tasks" : "Nadcházející úkoly") : t("Dnešní úkoly")}</h2>
          <span>{open.length} {t("otevřeno")}</span>
        </div>
        <div className="daily-switch" role="group" aria-label={en ? "Task schedule" : "Rozvrh úkolů"}>
          <button type="button" onClick={() => setLater(false)} aria-pressed={!later}>
            {en ? "Now" : "Teď"} <span>{queue.length}</span>
          </button>
          <button type="button" onClick={() => setLater(true)} aria-pressed={later}>
            {en ? "Later" : "Později"} <span>{future.length}</span>
          </button>
        </div>
        {!later && overdue.length > 0 && (
          <Link className="daily-late" to="/tasks?filter=overdue">
            {t("Po termínu: {count} — doplň je přednostně", { count: String(overdue.length) })}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
        {entries.length === 0 ? (
          <p className="daily-empty">
            {later ? (en ? "No future due dates." : "Žádné budoucí termíny.") : t("Nic naléhavého. Přidej úkol nebo pokračuj ve studiu.")}
          </p>
        ) : (
          <ul>
            {entries.slice(0, 5).map(task => (
              <li key={task.id}>
                <button type="button" className="daily-check" aria-pressed={false}
                  onClick={() => toggleTask(task.id)}
                  title={t("Splnit")} aria-label={t("Splnit úkol {title}", { title: task.title })}>
                  <Check size={16} aria-hidden="true" />
                </button>
                <span>{task.title}</span>
                {task.due && <TaskDue due={task.due} today={today} />}
              </li>
            ))}
          </ul>
        )}
        <div className="daily-foot">
          <Link className="atlas-action" to={later ? "/tasks?filter=upcoming" : "/tasks"}>
            {t("Otevřít úkoly")} <ArrowRight size={16} aria-hidden="true" />
          </Link>
          {entries.length > 5 && <span>{en ? "Showing 5 of " : "Zobrazeno 5 z "}{entries.length}</span>}
        </div>
      </div>
      <div className="daily-focus">
        <FocusTimer compact />
        <blockquote>
          <p>„{quote}“</p>
          <footer>{t("myšlenka dne")}</footer>
        </blockquote>
        <Link className="atlas-action" to={studyHref}>
          {t("Rychlý start: pokračovat ve studiu")} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export const TodayPanel = memo(TodayPanelInner);
