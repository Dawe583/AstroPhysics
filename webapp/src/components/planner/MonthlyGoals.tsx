import { memo, useState } from "react";
import { format } from "date-fns";
import { useLocalDay } from "@/hooks/useLocalDay";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, NeuInput, NeuProgress } from "@/components/ui";
import { Plus, Trash, Check } from "@/lib/icons";
import { useI18n } from "@/lib/i18n/store";
import { SuccessBurst } from "./SuccessBurst";

// An input may arrive before the midnight timer on resume. Render the
// subscribed day, but take the local date of each write at activation.
const habitDay = (at = Date.now()) => format(at, "yyyy-MM-dd");
const goalMonth = (at = Date.now()) => format(at, "yyyy-MM");

function MonthlyGoalsInner() {
  const { t } = useI18n();
  const goals = useDashboard((s) => s.monthlyGoals);
  const addGoal = useDashboard((s) => s.addGoal);
  const toggleGoal = useDashboard((s) => s.toggleGoal);
  const deleteGoal = useDashboard((s) => s.deleteGoal);
  const bumpGoal = useDashboard((s) => s.bumpGoal);
  const habits = useDashboard((s) => s.habits);
  const addHabit = useDashboard((s) => s.addHabit);
  const toggleHabitDay = useDashboard((s) => s.toggleHabitDay);
  const deleteHabit = useDashboard((s) => s.deleteHabit);

  const [gTitle, setGTitle] = useState("");
  const [gTarget, setGTarget] = useState("10");
  const [hTitle, setHTitle] = useState("");
  const day = useLocalDay();
  const month = goalMonth(day);
  const today = habitDay(day);
  const monthGoals = goals.filter((g) => g.month === month);

  function saveGoal() {
    const title = gTitle.trim();
    const target = Number(gTarget);
    if (!title || !Number.isFinite(target) || target < 1) return;
    addGoal({ id: crypto.randomUUID(), title, month: goalMonth(), target: Math.floor(target), progress: 0, done: false });
    setGTitle("");
  }

  function saveHabit() {
    const title = hTitle.trim();
    if (!title) return;
    addHabit({ id: crypto.randomUUID(), title, days: {}, createdAt: habitDay() });
    setHTitle("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <NeuCard variant="raised" className="p-6">
        <h3 className="font-semibold">{t("Měsíční cíle — {month}", { month })}</h3>
        <p className="mb-3 text-xs text-[var(--nm-muted)]">{t("Cíl + průběh (např. 12 pomodor, 4 notebooky).")}</p>
        <div className="mb-3 flex gap-2">
          <NeuInput className="min-w-0 flex-1" value={gTitle} onChange={setGTitle} placeholder={t("Nový cíl…")} ariaLabel={t("Nový cíl")} onEnter={saveGoal} />
          <input type="number" min={1} value={gTarget} onChange={(e) => setGTarget(e.target.value)} className="nm-input w-20 px-2 py-2 text-xs" title={t("Cílová hodnota")} aria-label={t("Cílová hodnota")} />
          <NeuButton size="sm" variant="primary" icon={Plus} onClick={saveGoal}>{t("Přidat")}</NeuButton>
        </div>
        <div className="space-y-2">
          {monthGoals.length === 0 && <p className="text-xs text-[var(--nm-muted)]">{t("Zatím žádné cíle pro tento měsíc.")}</p>}
          {monthGoals.map((g) => (
            <div key={g.id} className="nm-inset-sm rounded-xl p-3">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => toggleGoal(g.id)} className="nm-inset-sm relative flex h-6 w-6 items-center justify-center rounded-lg" title={t("Splnit")} aria-label={g.done ? t("Znovu otevřít cíl {title}", { title: g.title }) : t("Splnit cíl {title}", { title: g.title })} aria-pressed={g.done}>
                  {g.done && <Check size={14} className="text-[var(--nm-accent)]" weight="bold" />}
                  <SuccessBurst active={g.done} mark={false} className="inset-0" />
                </button>
                <span className={`min-w-0 flex-1 break-words text-sm font-medium ${g.done ? "line-through text-[var(--nm-muted)]" : ""}`}>{g.title}</span>
                <span className="tnum text-xs text-[var(--nm-muted)]">{g.progress}/{g.target}</span>
                <button type="button" className="nm-btn rounded-lg px-2 py-1 text-xs" onClick={() => bumpGoal(g.id, 1)}>+1</button>
                <button type="button" className="nm-btn rounded-lg p-1.5" onClick={() => { if (window.confirm(t("Smazat cíl?"))) deleteGoal(g.id); }} title={t("Smazat")} aria-label={t("Smazat cíl {title}", { title: g.title })}><Trash size={13} className="text-[var(--nm-tone-red)]" /></button>
              </div>
              <div className="mt-2"><NeuProgress value={g.target === 0 ? 0 : (g.progress / g.target) * 100} size="sm" ariaLabel={t("Průběh cíle {title}", { title: g.title })} /></div>
            </div>
          ))}
        </div>
      </NeuCard>

      <NeuCard variant="raised" className="p-6">
        <h3 className="font-semibold">{t("Habit tracker — denní check-in")}</h3>
        <p className="mb-3 text-xs text-[var(--nm-muted)]">{t("Dnes: {date}. Zaškrtni splněné návyky.", { date: today })}</p>
        <div className="mb-3 flex gap-2">
          <NeuInput className="min-w-0 flex-1" value={hTitle} onChange={setHTitle} placeholder={t("Nový návyk (např. 30\u00A0min teorie)…")} ariaLabel={t("Nový návyk")} onEnter={saveHabit} />
          <NeuButton size="sm" variant="primary" icon={Plus} onClick={saveHabit}>{t("Přidat")}</NeuButton>
        </div>
        <div className="space-y-2">
          {habits.length === 0 && <p className="text-xs text-[var(--nm-muted)]">{t("Zatím žádné návyky.")}</p>}
          {habits.map((h) => {
            const checked = !!h.days[today];
            const weekCount = Object.values(h.days).filter(Boolean).length;
            return (
              <div key={h.id} className="nm-inset-sm flex items-center gap-2 rounded-xl p-3">
                <button type="button" onClick={() => toggleHabitDay(h.id, habitDay())} className="nm-inset-sm flex h-6 w-6 items-center justify-center rounded-lg" title={t("Check-in dnes")} aria-label={checked ? t("Zrušit dnešní check-in návyku {title}", { title: h.title }) : t("Zaznamenat dnešní check-in návyku {title}", { title: h.title })} aria-pressed={checked}>
                  {checked && <Check size={14} className="text-[var(--nm-accent)]" weight="bold" />}
                </button>
                <span className="min-w-0 flex-1 break-words text-sm font-medium">{h.title}</span>
                <span className="tnum text-[11px] text-[var(--nm-muted)]">{t("{count}× celkem", { count: String(weekCount) })}</span>
                <button type="button" className="nm-btn rounded-lg p-1.5" onClick={() => { if (window.confirm(t("Smazat návyk?"))) deleteHabit(h.id); }} title={t("Smazat")} aria-label={t("Smazat návyk {title}", { title: h.title })}><Trash size={13} className="text-[var(--nm-tone-red)]" /></button>
              </div>
            );
          })}
        </div>
      </NeuCard>
    </div>
  );

}

export const MonthlyGoals = memo(MonthlyGoalsInner);
