import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { getPreset, STUDIO_PRESETS, defaultRaw, mappedParams, displayParam, type ParamMap } from "@/lib/studio/presets";
import { cn } from "@/lib/cn";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";

export default function StudioPanel({ onParams }: { onParams: (id: string, mapped: ParamMap) => void }) {
  const { t } = useI18n();
  const [sel, setSel] = useState(STUDIO_PRESETS[0].id);
  const preset = getPreset(sel);
  const [raw, setRaw] = useState<ParamMap>(() => defaultRaw(STUDIO_PRESETS[0]));

  const mapped = useMemo(() => mappedParams(preset, raw), [preset, raw]);
  const rows = useMemo(() => preset.verify(mapped), [preset, mapped]);
  const allOK = rows.filter((r) => !r.info).every((r) => r.ok);

  const pick = (id: string) => {
    const p = getPreset(id);
    setSel(id);
    const r = defaultRaw(p);
    setRaw(r);
    onParams(id, mappedParams(p, r));
  };
  const onTabKey = (e: ReactKeyboardEvent, idx: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (idx + 1) % STUDIO_PRESETS.length;
    else if (e.key === "ArrowLeft") nextIndex = (idx - 1 + STUDIO_PRESETS.length) % STUDIO_PRESETS.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = STUDIO_PRESETS.length - 1;
    if (nextIndex === null) return;
    e.preventDefault();
    const next = STUDIO_PRESETS[nextIndex];
    pick(next.id);
    document.getElementById(`studio-tab-${next.id}`)?.focus();
  };

  const json = useMemo(() => {
    const params = Object.fromEntries(Object.entries(mapped).map(([k, v]) => [k, Number(v.toPrecision(8))]));
    return JSON.stringify({ scene: sel, params }, null, 2);
  }, [sel, mapped]);

  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(json); setCopied(true); setTimeout(() => setCopied(false), 1500); }
    catch { setCopied(false); }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="nm-card p-5">
        <h2 className="font-bold mb-1">{t("Simulation Studio")}</h2>
        <p className="text-sm text-[var(--nm-muted)] mb-3">{t("Dvanáct presetů, živá verifikace. Vyber scénu a hýbej posuvníky.")}</p>
        <div className="flex gap-2 flex-wrap" role="tablist" aria-label={t("Presety")}>
          {STUDIO_PRESETS.map((p, i) => (
            <button key={p.id} id={`studio-tab-${p.id}`} role="tab" aria-selected={sel === p.id} aria-controls={`studio-panel-${p.id}`} tabIndex={sel === p.id ? 0 : -1}
              onClick={() => pick(p.id)} onKeyDown={(e) => onTabKey(e, i)}
              className={cn("nm-btn px-3 py-1.5 text-xs", sel === p.id && "nm-inset font-bold")}>{p.title}</button>
          ))}
        </div>
      </div>

      {STUDIO_PRESETS.map((p) => (
        <div key={p.id} className="nm-card px-[min(1.25rem,20px)] py-5" role="tabpanel" id={`studio-panel-${p.id}`} aria-labelledby={`studio-tab-${p.id}`} hidden={sel !== p.id} tabIndex={0}>
          {sel === p.id && (
            <>
              <h3 className="font-bold">{preset.title}</h3>
              <p className="text-sm text-[var(--nm-muted)] mb-4">{preset.blurb}</p>
              <div className="flex flex-col gap-4">
                {preset.params.map((d) => (
                  <div key={d.key}>
                    <div className="flex flex-wrap justify-between gap-x-2 wrap-anywhere text-sm mb-1">
                      <span className="text-[var(--nm-muted)]">{d.label}</span>
                      <span className="font-mono font-semibold">{displayParam(d, raw[d.key] ?? d.value)}</span>
                    </div>
                    {d.choices ? (
                      <div className="flex flex-wrap gap-2" role="group" aria-label={d.label}>
                        {d.choices.map((c, i) => (
                          <button key={c} onClick={() => { const r = { ...raw, [d.key]: i }; setRaw(r); onParams(sel, mappedParams(preset, r)); }} aria-pressed={Math.round(raw[d.key] ?? d.value) === i}
                            className={cn("nm-btn max-w-full px-[min(.75rem,12px)] py-1 text-xs", Math.round(raw[d.key] ?? d.value) === i && "nm-inset font-bold")}>{c}</button>
                        ))}
                      </div>
                    ) : (
                      <input type="range" className="w-full" min={d.min} max={d.max} step={d.step} aria-label={d.label}
                        aria-valuetext={displayParam(d, raw[d.key] ?? d.value)}
                        value={raw[d.key] ?? d.value}
                        onChange={(e) => { const r = { ...raw, [d.key]: Number(e.target.value) }; setRaw(r); onParams(sel, mappedParams(preset, r)); }} />
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ))}

      <div className="nm-card px-[min(1.25rem,20px)] py-5">
        <p className="font-mono text-[11px] tracking-widest text-[var(--nm-muted)] mb-3">{t("LIVE VERIFICATION — ČISTÁ MATEMATIKA, PŘEPOČET PŘI KAŽDÉM POHYBU")}</p>
        <div className="flex flex-col gap-3">
          {rows.map((r) => (
            <div key={r.name} className="border-b border-black/5 pb-2 wrap-anywhere">
              <div className="flex flex-wrap justify-between items-start gap-2">
                <span className="min-w-[min(100%,7rem)] flex-1 text-sm font-semibold">{r.tex ? <>{r.mathLabel}: <MathFormula tex={r.tex} /></> : r.name}</span>
                <span lang="en" className={cn("font-mono text-xs font-bold px-2 py-0.5 rounded-full nm-inset",
                  r.info ? "text-[var(--nm-muted)]" : r.ok ? "text-[var(--nm-green)]" : "text-[var(--nm-red)]")}>{r.info ? "INFO" : r.ok ? "PASS" : "FAIL"}</span>
              </div>
              <div className="font-mono text-[11px] text-[var(--nm-muted)]">{t("očekáváno: {expect}", { expect: r.expect })}</div>
              <div className="font-mono text-xs">{r.actual}</div>
              {r.detail && <div className="text-xs text-[var(--nm-muted)]">{r.detail}</div>}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 mt-4 flex-wrap">
          <span className={cn("nm-inset rounded-full px-3 py-1 text-xs font-bold", allOK ? "text-[var(--nm-green)]" : "text-[var(--nm-red)]")}>
            {allOK ? t("Vše drží pro {title} při těchto parametrech", { title: preset.title }) : t("Aspoň jedna identita selhává — čti která, výše")}
          </span>
          <button onClick={copy} className="nm-btn px-3 py-1.5 text-xs font-mono">{copied ? t("Zkopírováno ✓") : t("Copy JSON")}</button>
        </div>
        <pre className="font-mono text-[11px] mt-3 p-3 nm-inset rounded-lg overflow-auto">{json}</pre>
      </div>
    </div>
  );
}
