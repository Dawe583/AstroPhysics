import { useI18n } from "@/lib/i18n/store";

interface Props {
  value: number; // 0-100
  size?: number;
  label?: string;
}

export function ProgressRing({ value, size = 120, label }: Props) {
  const { t } = useI18n();
  const v = Math.max(0, Math.min(100, value));
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (v / 100) * c;
  return (
    <div className="flex flex-col items-center gap-2" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? t("Průběh")}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke="rgba(163,177,198,0.35)" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round"
          stroke="url(#plannerRing)" strokeDasharray={c} strokeDashoffset={off}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.3s var(--ease-out-expo)" }}
        />
        <defs>
          <linearGradient id="plannerRing" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
        </defs>
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="mono" fontSize={size * 0.2} fontWeight={800} fill="var(--nm-text)">
          {Math.round(v)}&nbsp;%
        </text>
      </svg>
      {label && <div className="text-xs text-[var(--nm-muted)]">{label}</div>}
    </div>
  );
}
