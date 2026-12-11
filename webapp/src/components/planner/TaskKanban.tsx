import { useDashboard } from "@/store";
import { memo, useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { taskKanban, type Task, type TaskStatus } from "@/lib/types";
import { NeuCard, NeuBadge } from "@/components/ui";
import { format } from "date-fns";
import { useI18n } from "@/lib/i18n/store";
import { checkStagger, springCheck } from "@/lib/motion";

const CHECK_STAGGER_CAP = 6;

function staggerDelay(index: number): number {
  const { delayChildren = 0, staggerChildren = 0 } = checkStagger;
  const base = typeof delayChildren === "number" ? delayChildren : 0;
  return base + staggerChildren * Math.min(index, CHECK_STAGGER_CAP - 1);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function morphPath(progress: number): string {
  const p = Math.min(1, Math.max(0, progress));
  const cx = 12;
  const cy = 12;
  if (p < 0.28) {
    const fraction = 1 - p / 0.28;
    const arm = 7 * fraction * fraction;
    return `M${round(cx - arm)} ${cy}L${round(cx + Math.max(arm, 0.01))} ${cy}M${cx} ${round(cy - arm)}L${cx} ${round(cy + Math.max(arm, 0.01))}`;
  }
  if (p < 0.35) {
    const x = cx - 6 * ((p - 0.28) / 0.07);
    return `M${round(x)} ${cy}L${round(x + 0.01)} ${cy}`;
  }
  const first = Math.hypot(5, 6);
  const second = Math.hypot(9, 14);
  const drawn = Math.max(0.01, (p - 0.35) / 0.65) * (first + second);
  if (drawn <= first) {
    const u = drawn / first;
    return `M6 12L${round(6 + 5 * u)} ${round(12 + 6 * u)}`;
  }
  const u = (drawn - first) / second;
  return `M6 12L11 18L${round(11 + 9 * u)} ${round(18 - 14 * u)}`;
}

function TaskCheck({ task, index }: { task: Task; index: number }) {
  const { t } = useI18n();
  const toggleTask = useDashboard((s) => s.toggleTask);
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(reduceMotion && task.done ? 1 : 0);
  const d = useTransform(progress, morphPath);
  const mounted = useRef(false);
  useEffect(() => {
    const delay = mounted.current ? 0 : staggerDelay(index);
    mounted.current = true;
    const controls = animate(
      progress,
      task.done ? 1 : 0,
      reduceMotion ? { duration: 0 } : { ...springCheck, delay: task.done ? delay : 0 }
    );
    return () => controls.stop();
  }, [task.done, index, progress, reduceMotion]);
  return (
    <button
      type="button"
      onClick={() => toggleTask(task.id)}
      aria-pressed={task.done}
      aria-label={task.done ? t("Znovu otevřít úkol {title}", { title: task.title }) : t("Splnit úkol {title}", { title: task.title })}
      title={t("Přepnout")}
      className="nm-inset-sm flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={task.done ? "text-[var(--nm-accent)]" : "text-[var(--nm-muted)]"}
      >
        <motion.path d={d} />
      </svg>
    </button>
  );
}

export function TaskKanban({ weekFilter, projectFilter }: { weekFilter?: string; projectFilter?: string }) {
  const { t } = useI18n();

  const COLS: { id: TaskStatus; title: string }[] = [
    { id: "todo", title: t("K udělání") },
    { id: "doing", title: t("V běhu") },
    { id: "done", title: t("Hotovo") },
  ];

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
            {items.length === 0 && <p className="text-xs text-[var(--nm-muted)]">{t("Prázdné")}</p>}
            {items.map((task, index) => (
              <div key={task.id} className="nm-raised-sm min-w-0 rounded-xl p-3">
                <p className={`break-words text-sm font-medium ${task.done ? "line-through text-[var(--nm-muted)]" : ""}`}>{task.title}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <NeuBadge tone={task.priority === "low" ? "neutral" : "orange"}>{task.priority === "high" ? t("Vysoká") : task.priority === "medium" ? t("Střední") : t("Nízká")}</NeuBadge>
                  {task.due && <span className="text-[10px] text-[var(--nm-muted)]">{format(new Date(`${task.due}T12:00:00`), "d. M.")}</span>}
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <TaskCheck task={task} index={index} />
                  <button type="button" aria-label={t("Posunout úkol {title} vzad", { title: task.title })} className="nm-btn rounded-lg px-2 py-1 text-[11px]" disabled={taskKanban(task) === "todo"} onClick={() => setTaskStatus(task.id, step(taskKanban(task), -1))}>←</button>
                  <button type="button" aria-label={t("Posunout úkol {title} vpřed", { title: task.title })} className="nm-btn rounded-lg px-2 py-1 text-[11px]" disabled={taskKanban(task) === "done"} onClick={() => setTaskStatus(task.id, step(taskKanban(task), 1))}>→</button>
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
