import { useDashboard } from "@/store";
import { memo } from "react";
import { taskKanban, type TaskStatus } from "@/lib/types";
import { NeuCard, NeuBadge } from "@/components/ui";
import { format } from "date-fns";

const COLS: { id: TaskStatus; title: string }[] = [
  { id: "todo", title: "K udělání" },
  { id: "doing", title: "V běhu" },
  { id: "done", title: "Hotovo" },
];

export function TaskKanban({ weekFilter, projectFilter }: { weekFilter?: string; projectFilter?: string }) {
  const tasks = useDashboard((s) => s.tasks);
  const setTaskStatus = useDashboard((s) => s.setTaskStatus);

  const visible = tasks.filter((t) => {
    if (weekFilter && weekFilter !== "" && String(t.weekId ?? "") !== weekFilter) return false;
    if (projectFilter && projectFilter !== "" && (t.projectId ?? "") !== projectFilter) return false;
    return true;
  });

  const order: TaskStatus[] = ["todo", "doing", "done"];
  const step = (cur: TaskStatus, dir: 1 | -1): TaskStatus => {
    const i = order.indexOf(cur);
    return order[Math.max(0, Math.min(order.length - 1, i + dir))];
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {COLS.map((c) => {
        const items = visible.filter((t) => taskKanban(t) === c.id);
        return (
          <NeuCard key={c.id} variant="inset-sm" className="flex min-h-[220px] flex-col gap-2 p-4">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold">{c.title}</h2>
              <span className="nm-pill px-2 py-0.5 text-[10px] tnum">{items.length}</span>
            </div>
            {items.length === 0 && <p className="text-xs text-[var(--nm-muted)]">Prázdné</p>}
            {items.map((t) => (
              <div key={t.id} className="nm-raised-sm rounded-xl p-3">
                <p className={`text-sm font-medium ${t.done ? "line-through text-[var(--nm-muted)]" : ""}`}>{t.title}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <NeuBadge tone={t.priority === "low" ? "neutral" : "orange"}>{t.priority === "high" ? "Vysoká" : t.priority === "medium" ? "Střední" : "Nízká"}</NeuBadge>
                  {t.due && <span className="text-[10px] text-[var(--nm-muted)]">{format(new Date(`${t.due}T12:00:00`), "d. M.")}</span>}
                </div>
                <div className="mt-2 flex gap-1.5">
                  <button type="button" aria-label={`Posunout úkol ${t.title} vzad`} className="nm-btn rounded-lg px-2 py-1 text-[11px]" disabled={taskKanban(t) === "todo"} onClick={() => setTaskStatus(t.id, step(taskKanban(t), -1))}>←</button>
                  <button type="button" aria-label={`Posunout úkol ${t.title} vpřed`} className="nm-btn rounded-lg px-2 py-1 text-[11px]" disabled={taskKanban(t) === "done"} onClick={() => setTaskStatus(t.id, step(taskKanban(t), 1))}>→</button>
                </div>
              </div>
            ))}
          </NeuCard>
        );
      })}
    </div>
  );
}

export default memo(TaskKanban);