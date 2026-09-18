import { Link } from "react-router-dom";
import { memo } from "react";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { useDashboard, selectTaskStats } from "@/store";
import { useShallow } from "zustand/react/shallow";
import { NeuCard } from "@/components/ui";
import { quoteOfDay } from "@/lib/planner/quotes";
import { FocusTimer } from "./FocusTimer";
import { PlayCircle, CrosshairIcon, ArrowRight } from "@/lib/icons";

function TodayPanel() {
  const tasks = useDashboard((s) => s.tasks);
  const toggleTask = useDashboard((s) => s.toggleTask);
  const stats = useDashboard(useShallow(selectTaskStats));
  const today = format(new Date(), "yyyy-MM-dd");
  const todayTasks = tasks.filter((t) => !t.done && (!t.due || t.due <= today)).slice(0, 5);
  const overdue = tasks.filter((t) => t.due && !t.done && t.due < today);
  const dateStr = format(new Date(), "EEEE d. MMMM", { locale: cs });
  const quote = quoteOfDay();

  return (
    <NeuCard variant="raised-lg" className="p-8">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-teal-600">DNES — {dateStr}</p>
      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold"><CrosshairIcon size={16} /> Dnešní úkoly ({stats.open} otevřeno)</h3>
          {overdue.length > 0 && (
            <p className="mb-2 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-600">
              Po termínu: {overdue.length} — doplň je přednostně
            </p>
          )}
          {todayTasks.length === 0 ? (
            <p className="text-xs text-[var(--nm-muted)]">Nic naléhavého. Přidej úkol nebo pokračuj ve studiu.</p>
          ) : (
            <ul className="space-y-1.5">
              {todayTasks.map((t) => (
                <li key={t.id} className="flex items-center gap-2 text-sm">
                  <button type="button" onClick={() => toggleTask(t.id)} className="nm-inset-sm h-5 w-5 shrink-0 rounded" title="Splnit" />
                  <span className="min-w-0 flex-1 truncate">{t.title}</span>
                  {t.due && t.due < today && <span className="text-[10px] font-bold text-red-500">PO TERMÍNU</span>}
                </li>
              ))}
            </ul>
          )}
          <Link to="/tasks" className="nm-btn mt-3 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium">
            <span>Otevřít úkoly</span><ArrowRight size={17} weight="bold" aria-hidden="true" />
          </Link>
        </div>
        <div>
          <FocusTimer compact />
        </div>
        <div className="flex flex-col gap-3">
          <blockquote className="nm-inset-sm rounded-xl p-4 text-sm italic text-[var(--nm-text)]">„{quote}“<div className="mt-1 text-[10px] not-italic text-[var(--nm-muted)]">citát dne</div></blockquote>
          <Link to="/studies" className="nm-btn nm-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold">
            <PlayCircle size={17} weight="bold" aria-hidden="true" /><span>Rychlý start: pokračovat ve studiu</span>
          </Link>
        </div>
      </div>
    </NeuCard>
  );

export default memo(TodayPanel);
}