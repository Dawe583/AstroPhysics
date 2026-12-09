import { memo, useState } from "react";
import { format } from "date-fns";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, NeuInput, NeuProgress } from "@/components/ui";
import { Plus, Trash, Check } from "@/lib/icons";

function MonthlyGoalsInner() {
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
  const month = format(new Date(), "yyyy-MM");
  const today = format(new Date(), "yyyy-MM-dd");
  const monthGoals = goals.filter((g) => g.month === month);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <NeuCard variant="raised" className="p-6">
        <h3 className="font-semibold">Měsíční cíle — {month}</h3>
        <p className="mb-3 text-xs text-[var(--nm-muted)]">Cíl + průběh (např. 12 pomodor, 4 notebooky).</p>
        <div className="mb-3 flex gap-2">
          <NeuInput className="flex-1" value={gTitle} onChange={setGTitle} placeholder="Nový cíl..." ariaLabel="Nový cíl" onEnter={() => { const t = Number(gTarget); if (gTitle.trim() && Number.isFinite(t) && t >= 1) { addGoal({ id: crypto.randomUUID(), title: gTitle.trim(), month, target: Math.floor(t), progress: 0, done: false }); setGTitle(""); } }} />
          <input type="number" min={1} value={gTarget} onChange={(e) => setGTarget(e.target.value)} className="nm-input w-20 px-2 py-2 text-xs" title="Cílová hodnota" aria-label="Cílová hodnota" />
          <NeuButton size="sm" variant="primary" icon={Plus} onClick={() => { const t = Number(gTarget); if (!gTitle.trim() || !Number.isFinite(t) || t < 1) return; addGoal({ id: crypto.randomUUID(), title: gTitle.trim(), month, target: Math.floor(t), progress: 0, done: false }); setGTitle(""); }}>Přidat</NeuButton>
        </div>
        <div className="space-y-2">
          {monthGoals.length === 0 && <p className="text-xs text-[var(--nm-muted)]">Zatím žádné cíle pro tento měsíc.</p>}
          {monthGoals.map((g) => (
            <div key={g.id} className="nm-inset-sm rounded-xl p-3">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => toggleGoal(g.id)} className="nm-inset-sm flex h-6 w-6 items-center justify-center rounded-lg" title="Splnit" aria-label={g.done ? `Znovu otevřít cíl ${g.title}` : `Splnit cíl ${g.title}`} aria-pressed={g.done}>
                  {g.done && <Check size={14} className="text-[var(--nm-accent)]" weight="bold" />}
                </button>
                <span className={`flex-1 text-sm font-medium ${g.done ? "line-through text-[var(--nm-muted)]" : ""}`}>{g.title}</span>
                <span className="tnum text-xs text-[var(--nm-muted)]">{g.progress}/{g.target}</span>
                <button type="button" className="nm-btn rounded-lg px-2 py-1 text-xs" onClick={() => bumpGoal(g.id, 1)}>+1</button>
                <button type="button" className="nm-btn rounded-lg p-1.5" onClick={() => { if (window.confirm("Smazat cíl?")) deleteGoal(g.id); }} title="Smazat" aria-label={`Smazat cíl ${g.title}`}><Trash size={13} className="text-[var(--nm-tone-red)]" /></button>
              </div>
              <div className="mt-2"><NeuProgress value={g.target === 0 ? 0 : (g.progress / g.target) * 100} size="sm" ariaLabel={`Průběh cíle ${g.title}`} /></div>
            </div>
          ))}
        </div>
      </NeuCard>

      <NeuCard variant="raised" className="p-6">
        <h3 className="font-semibold">Habit tracker — denní check-in</h3>
        <p className="mb-3 text-xs text-[var(--nm-muted)]">Dnes: {today}. Zaškrtni splněné návyky.</p>
        <div className="mb-3 flex gap-2">
          <NeuInput className="flex-1" value={hTitle} onChange={setHTitle} placeholder="Nový návyk (např. 30 min teorie)..." ariaLabel="Nový návyk" onEnter={() => { if (hTitle.trim()) { addHabit({ id: crypto.randomUUID(), title: hTitle.trim(), days: {}, createdAt: today }); setHTitle(""); } }} />
          <NeuButton size="sm" variant="primary" icon={Plus} onClick={() => { if (!hTitle.trim()) return; addHabit({ id: crypto.randomUUID(), title: hTitle.trim(), days: {}, createdAt: today }); setHTitle(""); }}>Přidat</NeuButton>
        </div>
        <div className="space-y-2">
          {habits.length === 0 && <p className="text-xs text-[var(--nm-muted)]">Zatím žádné návyky.</p>}
          {habits.map((h) => {
            const checked = !!h.days[today];
            const weekCount = Object.values(h.days).filter(Boolean).length;
            return (
              <div key={h.id} className="nm-inset-sm flex items-center gap-2 rounded-xl p-3">
                <button type="button" onClick={() => toggleHabitDay(h.id, today)} className="nm-inset-sm flex h-6 w-6 items-center justify-center rounded-lg" title="Check-in dnes" aria-label={checked ? `Zrušit dnešní check-in návyku ${h.title}` : `Zaznamenat dnešní check-in návyku ${h.title}`} aria-pressed={checked}>
                  {checked && <Check size={14} className="text-[var(--nm-accent)]" weight="bold" />}
                </button>
                <span className="flex-1 text-sm font-medium">{h.title}</span>
                <span className="tnum text-[11px] text-[var(--nm-muted)]">{weekCount}× celkem</span>
                <button type="button" className="nm-btn rounded-lg p-1.5" onClick={() => { if (window.confirm("Smazat návyk?")) deleteHabit(h.id); }} title="Smazat" aria-label={`Smazat návyk ${h.title}`}><Trash size={13} className="text-[var(--nm-tone-red)]" /></button>
              </div>
            );
          })}
        </div>
      </NeuCard>
    </div>
  );

}

export const MonthlyGoals = memo(MonthlyGoalsInner);
