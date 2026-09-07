import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface UpcomingListProps {
  items: {
    icon: LucideIcon;
    title: string;
    meta: string;
    tone?: "indigo" | "orange" | "green";
  }[];
}

const toneColors: Record<NonNullable<UpcomingListProps["items"][number]["tone"]>, string> = {
  indigo: "#6366f1",
  orange: "#f59e0b",
  green: "#10b981",
};

export function UpcomingList({ items }: UpcomingListProps) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item, i) => (
        <motion.div
          key={item.title}
          className="nm-inset-sm flex items-center gap-3 rounded-xl p-3"
          initial={{ x: -8, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: i * 0.05 }}
        >
          <item.icon size={16} style={{ color: toneColors[item.tone ?? "indigo"] }} />
          <div className="flex-1">
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="text-[10px] text-[var(--nm-muted)]">{item.meta}</p>
          </div>
          <ChevronRight size={14} className="ml-auto text-[var(--nm-muted)]" />
        </motion.div>
      ))}
    </div>
  );
}
