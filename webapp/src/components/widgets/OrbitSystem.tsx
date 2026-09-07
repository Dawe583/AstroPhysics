import { motion } from "framer-motion";
import { transitionSmooth } from "@/lib/motion";
import { Planet } from "@/lib/icons";

const orbitSpins = [
  { key: 1, dur: 16, cls: "w-2.5 h-2.5", grad: false, radius: 88 },
  { key: 2, dur: 24, cls: "w-2 h-2", grad: false, radius: 120 },
  { key: 3, dur: 32, cls: "w-3.5 h-3.5", grad: true, radius: 152 },
];

const ticks = [
  "left-1/2 top-0 -translate-x-1/2",
  "left-1/2 top-full -translate-x-1/2 -translate-y-full",
  "left-0 top-1/2 -translate-y-1/2",
  "left-full top-1/2 -translate-y-1/2",
];

export function OrbitSystem() {
  return (
    <motion.div
      className="relative flex h-72 w-72 items-center justify-center"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={transitionSmooth}
    >
      <div
        className="absolute h-56 w-56 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, rgba(14,165,164,0.5), transparent 70%)" }}
      />
      <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(13,148,136,0.16)]" />
      <div className="absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(13,148,136,0.12)]">
        {ticks.map((t) => (
          <span key={t} className={`absolute h-px w-px rounded-full bg-teal-500/30 ${t}`} />
        ))}
      </div>
      <motion.div
        className="absolute left-1/2 top-1/2 h-[19rem] w-[19rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[rgba(13,148,136,0.10)]"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 90, ease: "linear" }}
      />
      {orbitSpins.map(({ key, dur, cls, grad, radius }) => (
        <motion.div
          key={key}
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: dur, ease: "linear" }}
        >
          <div
            className="absolute left-1/2 top-1/2"
            style={{ transform: `translate(-50%, -50%) translateY(-${radius}px)` }}
          >
            <div
              className={`nm-raised-sm rounded-full ${cls}`}
              style={grad ? { background: "linear-gradient(135deg, #0d9488, #14b8a6)" } : undefined}
            />
            <span className="absolute left-0 top-1/2 -ml-1 h-1 w-1 -translate-y-1/2 rounded-full bg-[rgba(14,165,164,0.4)]" />
          </div>
        </motion.div>
      ))}
      <motion.div
        className="nm-raised-sm flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full"
        animate={{ y: [0, -9, 0] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
      >
        <Planet size={32} weight="duotone" color="#0d9488" />
      </motion.div>
    </motion.div>
  );
}
