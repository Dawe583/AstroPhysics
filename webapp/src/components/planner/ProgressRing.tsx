import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { DigitReveal } from "@/components/ui";
import { useI18n } from "@/lib/i18n/store";

interface Props {
  value: number; // 0-100
  size?: number;
  label?: string;
}

export function ProgressRing({ value, size = 120, label }: Props) {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();
  const [swept, setSwept] = useState(false);
  useEffect(() => {
    if (reduceMotion) return;
    const frame = requestAnimationFrame(() => setSwept(true));
    return () => cancelAnimationFrame(frame);
  }, [reduceMotion]);
  const v = Math.max(0, Math.min(100, value));
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (v / 100) * c;
  const dashOffset = reduceMotion || swept ? off : c;
  return (
    <div className="flex flex-col items-center gap-2" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? t("Průběh")}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke="rgba(163,177,198,0.35)" />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round"
            stroke="url(#plannerRing)" strokeDasharray={c} strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: reduceMotion ? "none" : "stroke-dashoffset 0.63s linear" }}
          />
          <defs>
            <linearGradient id="plannerRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>
        </svg>
        <span
          className="mono tnum pointer-events-none absolute inset-0 flex items-center justify-center font-extrabold"
          style={{ fontSize: size * 0.2, color: "var(--nm-text)" }}
        >
          <DigitReveal value={Math.round(v)} suffix={"\u00a0%"} />
        </span>
      </div>
      {label && <div className="text-xs text-[var(--nm-muted)]">{label}</div>}
    </div>
  );
}
