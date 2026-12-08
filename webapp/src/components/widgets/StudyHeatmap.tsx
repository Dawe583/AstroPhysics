import { motion } from "framer-motion";
import { itemVariants, springTap, useStagger } from "@/lib/motion";
import { CheckCircle } from "@/lib/icons";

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
  const stagger = useStagger();
  return (
    <motion.div
      className="grid grid-cols-6 gap-2"
      variants={stagger}
      initial="hidden"
      animate="show"
    >
      {weeks.map((week) => (
        <motion.button
          key={week.id}
          type="button"
          variants={itemVariants}
          whileTap={{ scale: 0.92 }}
          transition={springTap}
          className="nm-inset-sm flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl"
          style={
            week.status === "done"
              ? { backgroundColor: "color-mix(in srgb, var(--nm-accent) 22%, transparent)" }
              : week.status === "in-progress"
                ? { backgroundColor: "color-mix(in srgb, var(--nm-orange) 18%, transparent)" }
                : undefined
          }
          title={`Týden ${week.number} — ${week.title} (${statusLabels[week.status]})`}
          onClick={() => onToggle?.(week.id)}
        >
          {week.status === "done" ? (
            <>
              <CheckCircle size={13} weight="fill" color="var(--nm-accent)" />
              <span className="mono tnum text-[9px] font-bold text-[var(--nm-accent-strong)]">{week.number}</span>
            </>
          ) : week.status === "in-progress" ? (
            <>
              <span className="mono tnum text-xs font-bold text-[var(--nm-tone-orange)]">{week.number}</span>
              <span className="text-[8px] text-[var(--nm-tone-orange)]">běží</span>
            </>
          ) : (
            <>
              <span className="mono tnum text-xs font-bold text-[var(--nm-muted)]">{week.number}</span>
              <span className="text-[8px] text-[var(--nm-muted)]">—</span>
            </>
          )}
        </motion.button>
      ))}
    </motion.div>
  );
}
