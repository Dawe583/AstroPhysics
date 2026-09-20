import { Planet } from "@/lib/icons";

const orbitDots = [
  { top: "17%", left: "50%", size: 8, tone: "var(--nm-accent)" },
  { top: "52%", left: "84%", size: 6, tone: "var(--nm-blue)" },
  { top: "78%", left: "29%", size: 10, tone: "var(--nm-accent-strong)" },
];

/** Static hero instrument. It is deliberately animation-free and fully clipped. */
export function OrbitSystem() {
  return (
    <div className="instrument-frame flex items-center justify-center" aria-hidden="true">
      <div className="absolute inset-x-5 top-4 flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--nm-muted)]">
        <span>Orbital telemetry</span>
        <span className="text-[var(--nm-accent)]">Nominal</span>
      </div>

      <div className="absolute left-4 top-1/2 h-px w-[calc(100%-2rem)] bg-[color-mix(in_srgb,var(--nm-text)_7%,transparent)]" />
      <div className="absolute left-1/2 top-12 h-[calc(100%-6rem)] w-px bg-[color-mix(in_srgb,var(--nm-text)_7%,transparent)]" />

      <div className="absolute size-[72%] rounded-full border border-[color-mix(in_srgb,var(--nm-accent)_16%,transparent)]" />
      <div className="absolute size-[54%] rounded-full border border-dashed border-[color-mix(in_srgb,var(--nm-accent)_20%,transparent)]" />
      <div className="absolute size-[35%] rounded-full border border-[color-mix(in_srgb,var(--nm-text)_10%,transparent)]" />

      {orbitDots.map((dot) => (
        <span
          key={`${dot.top}-${dot.left}`}
          className="absolute rounded-full"
          style={{
            top: dot.top,
            left: dot.left,
            width: dot.size,
            height: dot.size,
            background: dot.tone,
            boxShadow: `0 0 0 4px color-mix(in srgb, ${dot.tone} 12%, transparent), 0 4px 12px color-mix(in srgb, ${dot.tone} 38%, transparent)`,
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}

      <div className="nm-raised-sm relative flex size-20 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--nm-accent)_22%,transparent)]">
        <div className="absolute inset-2 rounded-full shadow-[inset_0_0_16px_color-mix(in_srgb,var(--nm-accent)_14%,transparent)]" />
        <Planet size={34} weight="duotone" color="var(--nm-accent)" />
      </div>

      <div className="absolute inset-x-5 bottom-4 grid grid-cols-3 gap-4 font-mono text-[11px] leading-4 text-[var(--nm-muted)]">
        <span><b className="block text-[var(--nm-text)]">1.00 AU</b>radius</span>
        <span className="text-center"><b className="block text-[var(--nm-text)]">29.8 km/s</b>velocity</span>
        <span className="text-right"><b className="block text-[var(--nm-text)]">0.017</b>ecc.</span>
      </div>
    </div>
  );
}
