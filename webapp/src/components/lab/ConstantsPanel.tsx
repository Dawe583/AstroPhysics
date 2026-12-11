import { memo } from "react";
import { useMemo, useState } from "react";
import { MagnifyingGlass, Check } from "@/lib/icons";
import { searchConstants, formatConstantValue } from "@/lib/astro/constants";
import { useI18n } from "@/lib/i18n/store";

function ConstantsPanelInner() {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const list = useMemo(() => searchConstants(q), [q]);

  const copy = async (symbol: string, value: number) => {
    try {
      await navigator.clipboard.writeText(`${symbol} = ${value}`);
      setCopied(symbol);
      setTimeout(() => setCopied(null), 1500);
    } catch { /* clipboard nedostupný */ }
  };

  return (
    <div className="flex flex-col gap-3">
      <label className="nm-inset rounded-xl px-3 py-2 flex items-center gap-2">
        <MagnifyingGlass size={16} className="text-[var(--nm-muted)]" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("Hledat konstantu (např. Planck, pc, G)…")}
          className="bg-transparent text-sm w-full"
          aria-label={t("Hledat konstantu")}
        />
      </label>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {list.map((c) => (
          <div key={c.symbol} className="nm-raised-sm rounded-xl p-3.5 flex flex-col gap-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0 font-bold text-sm">{c.symbol} <span className="font-normal text-[var(--nm-muted)]">· {c.name}</span></span>
              <button
                onClick={() => void copy(c.symbol, c.value)}
                className="nm-btn shrink-0 px-2 py-1 text-[11px] font-semibold"
                title={t("Kopírovat hodnotu")}
              >
                {copied === c.symbol ? <Check size={13} /> : t("Kopie")}
              </button>
            </div>
            <span className="mono text-xs">{formatConstantValue(c.value)} {c.unit}</span>
            <span className="text-[11px] text-[var(--nm-muted)]">{c.description}</span>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="text-sm text-[var(--nm-muted)]">{t("Nic jsme nenašli.")}</p>}
    </div>
  );

}

export default memo(ConstantsPanelInner);
