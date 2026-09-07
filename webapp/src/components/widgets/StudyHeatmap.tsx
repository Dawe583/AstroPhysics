import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";

interface StudyHeatmapProps {
  weeks: {
    id: number;
    number: string;
    title: string;
    status: "todo" | "in-progress" | "done";
  }[];
  onToggle?: (id: number) => void;
}

const statusLabels: Record<StudyHeatmapProps["weeks"][number]["status"], string> = {
  todo: "k udělání",
  "in-progress": "probíhá",
  done: "hotovo",
};

export function StudyHeatmap({ weeks, onToggle }: StudyHeatmapProps) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {weeks.map((week, i) => (
        <motion.button
          key={week.id}
          className="nm-inset-sm flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl"
          style={
            week.status === "done"
              ? { backgroundColor: "rgba(99,102,241,0.16)" }
              : week.status === "in-progress"
                ? { backgroundColor: "rgba(245,158,11,0.12)" }
                : undefined
          }
          title={`Týden ${week.number} — ${week.title} (${statusLabels[week.status]})`}
          onClick={() => onToggle?.(week.id)}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: i * 0.03 }}
        >
          {week.status === "done" ? (
            <>
              <CheckCircle size={13} className="text-indigo-500" />
              <span className="text-[9px] font-bold text-indigo-500">{week.number}</span>
            </>
          ) : week.status === "in-progress" ? (
            <>
              <span className="text-xs font-bold text-amber-500">{week.number}</span>
              <span className="text-[8px] text-amber-500">běží</span>
            </>
          ) : (
            <>
              <span className="text-xs font-bold text-[var(--nm-muted)]">{week.number}</span>
              <span className="text-[8px] text-[var(--nm-muted)]">—</span>
            </>
          )}
        </motion.button>
      ))}
    </div>
  );
}
