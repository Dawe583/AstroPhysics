import { useState, type KeyboardEvent } from "react";
import { ArrowRight } from "@/lib/icons";
import type { Week, WeekStatus } from "@/lib/types";
import { useI18n } from "@/lib/i18n/store";
import { NeuButton } from "@/components/ui";

interface Props {
  weeks: Week[];
  progress: number;
  labels: Record<WeekStatus, string>;
  onOpen: (week: Week) => void;
}

/** Selecting a week is a preview, never an update to the planner. */
export function StudyWeekIndex({ weeks, progress, labels, onOpen }: Props) {
  const { t, language } = useI18n();
  const en = language === "en";
  const [picked, setPicked] = useState<number>();
  const current = weeks.find(week => week.id === picked)
    ?? weeks.find(week => week.status === "in-progress")
    ?? weeks.find(week => week.status === "todo")
    ?? weeks[0];
  const preview = en ? "Preview week" : "Náhled týdne";
  const weekLabel = en ? "Week" : "Týden";

  function navigate(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const offsets: Record<string, number> = {
      Home: 0, End: weeks.length - 1, ArrowRight: i + 1, ArrowLeft: i - 1,
    };
    const next = offsets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + weeks.length) % weeks.length;
    setPicked(weeks[index].id);
    event.currentTarget.parentElement?.querySelectorAll("button")[index]?.focus();
  }

  return (
    <section className="study-index" aria-label={en ? "Semester overview" : "Přehled semestru"}>
      {current && (
        <div className="study-selector">
          <div className="study-keys" role="group" aria-label={preview}>
            {weeks.map((week, i) => (
              <button type="button" key={week.id} data-status={week.status}
                aria-label={preview + " " + week.number + ": " + week.title + " · " + labels[week.status]}
                aria-controls="study-preview" aria-pressed={week.id === current.id}
                tabIndex={week.id === current.id ? 0 : -1}
                onClick={() => setPicked(week.id)} onKeyDown={event => navigate(event, i)}>
                {week.number}
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="study-preview">
            <div id="study-preview" aria-live="polite" aria-atomic="true">
              <span className="atlas-kicker">{weekLabel} {current.number} · {labels[current.status]}</span>
              <h2>{current.title}</h2>
              <p>{t("Cíl: {goal}", { goal: current.goal })}</p>
            </div>
            <NeuButton iconRight={ArrowRight} variant="primary" onClick={() => onOpen(current)}>
              {en ? "Go to week " : "Přejít na týden "}{current.number}
            </NeuButton>
          </div>
        </div>
      )}
      <div className="study-readout">
        <div>
          <span className="atlas-kicker">{t("celkový pokrok bloku")}</span>
          <strong>{progress} %</strong>
        </div>
        <div className="study-scale" role="progressbar" aria-label={t("celkový pokrok bloku")}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div style={{ width: progress + "%" }} />
        </div>
        <dl className="study-stats">
          {(["done", "in-progress", "todo"] as const).map(status => (
            <div key={status} data-status={status}>
              <dt>{labels[status]}</dt>
              <dd>{weeks.filter(week => week.status === status).length}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
