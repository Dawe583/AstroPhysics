import { memo } from "react";
import { motion } from "framer-motion";
import { itemVariants, listVariants } from "@/lib/motion";
import { CaretRight } from "@/lib/icons";
import type { IconType } from "@/lib/icons";

interface UpcomingListProps {
  items: {
    icon: IconType;
    title: string;
    meta: string;
    tone?: "teal" | "orange" | "green";
  }[];
}

const toneColors: Record<NonNullable<UpcomingListProps["items"][number]["tone"]>, string> = {
  teal: "#0ea5a4",
  orange: "#f59e0b",
  green: "#10b981",
};

function UpcomingListInner({ items }: UpcomingListProps) {
  return (
    <motion.div
      className="flex flex-col gap-2"
      variants={listVariants}
      initial="hidden"
      animate="show"
    >
      {items.map((item) => (
        <motion.div
          key={item.title}
          variants={itemVariants}
          className="nm-inset-sm flex items-center gap-3 rounded-xl p-3"
        >
          <item.icon size={17} weight="light" color={toneColors[item.tone ?? "teal"]} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-[var(--nm-text)]">{item.title}</p>
            <p className="text-[10px] text-[var(--nm-muted)]">{item.meta}</p>
          </div>
          <CaretRight size={13} weight="bold" color="var(--nm-muted)" className="ml-auto" />
        </motion.div>
      ))}
    </motion.div>
  );

}

export const UpcomingList = memo(UpcomingListInner);
