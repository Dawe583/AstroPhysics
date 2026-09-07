import { motion } from "framer-motion";
import { Telescope } from "lucide-react";

export function OrbitSystem() {
  return (
    <div className="relative h-64 w-64 flex items-center justify-center">
      <div className="absolute top-1/2 left-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(99,102,241,0.12)]" />
      <div className="absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(99,102,241,0.10)]" />
      <div className="absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[rgba(99,102,241,0.08)]" />
      <motion.div
        className="absolute inset-0"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
      >
        <div className="nm-raised-sm absolute top-0 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full" />
      </motion.div>
      <motion.div
        className="absolute inset-0"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 26, ease: "linear" }}
      >
        <div className="nm-raised-sm absolute top-1/2 right-0 h-2 w-2 -translate-y-1/2 rounded-full" />
      </motion.div>
      <motion.div
        className="absolute inset-0"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 34, ease: "linear" }}
      >
        <div
          className="nm-raised-sm absolute bottom-0 left-1/4 h-4 w-4 rounded-full"
          style={{ background: "linear-gradient(135deg, var(--nm-accent), var(--nm-accent-2))" }}
        />
      </motion.div>
      <motion.div
        className="nm-raised-sm flex h-16 w-16 items-center justify-center rounded-full"
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
      >
        <Telescope size={30} className="text-indigo-500" />
      </motion.div>
    </div>
  );
}
