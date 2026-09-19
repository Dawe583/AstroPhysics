import { memo, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { CaretLeft, CaretRight } from "@/lib/icons";
import { cn } from "@/lib/cn";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, isToday, addMonths, subMonths } from "date-fns";
import { cs } from "date-fns/locale";

export interface CalendarEvent {
  id: string;
  date: Date | string | number;
  title: string;
  tone?: "indigo" | "green" | "blue" | "orange" | "red" | "violet";
  allDay?: boolean;
}

export interface CalendarProps {
  value: Date;
  onChange: (date: Date) => void;
  events?: CalendarEvent[];
  className?: string;
  showMonthPicker?: boolean;
  locale?: typeof cs;
  disabledDates?: Date[];
  minDate?: Date;
  maxDate?: Date;
}

const toneBg: Record<NonNullable<CalendarEvent["tone"]>, string> = {
  indigo: "bg-[#6366f1]",
  green: "bg-[#8b5cf6]",
  blue: "bg-[#3b82f6]",
  orange: "bg-[#f59e0b]",
  red: "bg-[#ef4444]",
  violet: "bg-[#a855f7]",
};

const DAYS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"];

function CalendarInner({
  value,
  onChange,
  events = [],
  className,
  showMonthPicker = true,
  locale = cs,
  disabledDates = [],
  minDate,
  maxDate,
}: CalendarProps) {
  const [viewDate, setViewDate] = useState(value);

  const isDisabled = (date: Date) => {
    if (minDate && date < startOfDay(minDate)) return true;
    if (maxDate && date > endOfDay(maxDate)) return true;
    return disabledDates.some((d) => isSameDay(d, date));
  };

  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(viewDate);
  const weekStart = startOfWeek(monthStart, { weekStartsOn: 1, locale });
  const weekEnd = endOfWeek(monthEnd, { weekStartsOn: 1, locale });

  const days = useMemo(() => {
    const arr: Date[] = [];
    let current = weekStart;
    while (current <= weekEnd) {
      arr.push(current);
      current = addDays(current, 1);
    }
    return arr;
  }, [viewDate]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((ev) => {
      const key = format(new Date(ev.date), "yyyy-MM-dd");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    });
    return map;
  }, [events]);

  const goPrev = () => setViewDate(subMonths(viewDate, 1));
  const goNext = () => setViewDate(addMonths(viewDate, 1));
  const goToday = () => setViewDate(new Date());

  return (
    <div className={cn("nm-raised p-4 rounded-[16px]", className)} data-depth={1}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Předchozí měsíc"
            className="nm-btn-ghost p-1.5 rounded-full"
          >
            <CaretLeft size={17} weight="bold" />
          </button>
          {showMonthPicker ? (
            <button
              type="button"
              onClick={goToday}
              className="display font-semibold text-[var(--nm-text)] px-2 py-1 rounded-lg hover:bg-[var(--nm-surface)] transition-colors"
              aria-label={format(viewDate, "LLLL yyyy", { locale })}
            >
              {format(viewDate, "LLLL yyyy", { locale })}
            </button>
          ) : (
            <span className="display font-semibold text-[var(--nm-text)]">
              {format(viewDate, "LLLL yyyy", { locale })}
            </span>
          )}
          <button
            type="button"
            onClick={goNext}
            aria-label="Další měsíc"
            className="nm-btn-ghost p-1.5 rounded-full"
          >
            <CaretRight size={17} weight="bold" />
          </button>
        </div>
        {showMonthPicker && (
          <button type="button" onClick={goToday} className="nm-btn-ghost text-sm">
            Dnes
          </button>
        )}
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-1" role="row" aria-label="Dny v týdnu">
        {DAYS.map((day) => (
          <div key={day} className="text-center text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--nm-muted)] py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div role="grid" aria-label={`Kalendář pro ${format(viewDate, "LLLL yyyy", { locale })}`} className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const inMonth = isSameMonth(day, viewDate);
          const selected = isSameDay(day, value);
          const today = isToday(day);
          const disabled = isDisabled(day);
          const dayEvents = eventsByDay.get(format(day, "yyyy-MM-dd")) || [];

          return (
            <motion.button
              key={day.toISOString()}
              type="button"
              role="gridcell"
              aria-selected={selected}
              aria-disabled={disabled}
              aria-label={format(day, "EEEE, d. MMMM yyyy", { locale })}
              disabled={disabled}
              onClick={() => !disabled && onChange(day)}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "relative aspect-square flex flex-col items-center justify-start p-1 rounded-lg transition-colors",
                !inMonth && "text-[var(--nm-muted)] opacity-40",
                disabled && "pointer-events-none opacity-30",
                selected && "bg-[var(--nm-accent-soft)]",
                today && !selected && "nm-raised-sm",
                "hover:bg-[var(--nm-surface)]"
              )}
              style={{ zIndex: selected ? 1 : 0 }}
            >
              <span className={cn("tnum font-medium", selected && "text-[var(--nm-accent)]", today && !selected && "text-[var(--nm-accent)]")}>
                {format(day, "d")}
              </span>

              {/* Event dots */}
              {dayEvents.length > 0 && (
                <div className="mt-1 flex gap-0.5 overflow-hidden">
                  {dayEvents.slice(0, 3).map((ev) => (
                    <span
                      key={ev.id}
                      className={cn("size-1.5 rounded-full", toneBg[ev.tone ?? "indigo"])}
                      title={ev.title}
                    />
                  ))}
                  {dayEvents.length > 3 && (
                    <span className="tnum text-[8px] text-[var(--nm-muted)]">
                      +{dayEvents.length - 3}
                    </span>
                  )}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export const Calendar = memo(CalendarInner);
