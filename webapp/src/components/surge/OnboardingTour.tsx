import { memo, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { NeuCard, NeuButton } from "@/components/ui";
import { Planet } from "@/lib/icons";
import { easeOutExpo } from "@/lib/motion";
import { TOUR_STEPS, SHORTCUTS, isTourDone, markTourDone, pwaReadiness } from "@/lib/surge";
import type { PwaCheck } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

function LogoFlip({ replayKey }: { replayKey: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.span
      key={replayKey}
      aria-hidden="true"
      className="nm-glow-card flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
      style={{ transformStyle: "preserve-3d" }}
      initial={{ rotateY: 0 }}
      animate={{ rotateY: reduceMotion ? 0 : 360 }}
      transition={{ duration: 0.6, ease: easeOutExpo }}
    >
      <Planet size={22} weight="bold" className="text-[var(--nm-accent)]" />
    </motion.span>
  );
}

function OnboardingTourInner() {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  useEffect(() => { if (!isTourDone()) setOpen(true); }, []);
  if (!open) return <NeuButton size="sm" onClick={() => { setOpen(true); setStep(0); }}>{t("Spustit průvodce")}</NeuButton>;
  const s = TOUR_STEPS[step];
  const isFinalStep = step === TOUR_STEPS.length - 1;
  return (
    <div className="@container/tour" style={{ perspective: 900 }}>
      <motion.div
        initial={false}
        animate={isFinalStep ? "ready" : "idle"}
        variants={{
          idle: { opacity: 1, y: 0, rotateX: 0 },
          ready: reduceMotion
            ? { opacity: [0, 1], y: 0, rotateX: 0, transition: { duration: 0.15, ease: "easeOut" } }
            : { opacity: [0, 1], y: [24, 0], rotateX: [12, 0], transition: { duration: 0.55, ease: easeOutExpo } },
        }}
        style={{ transformStyle: "preserve-3d" }}
      >
        <NeuCard className="p-6 @max-[15rem]/tour:px-(--sp-1)">
          <div className="flex items-center gap-3" style={{ perspective: 600 }}>
            <LogoFlip replayKey={step} />
            <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("PRŮVODCE ({step}/{total})", { step: String(step + 1), total: String(TOUR_STEPS.length) })}</p>
          </div>
          <h2 className="mt-1 text-lg font-extrabold">{s.title}</h2>
          <p className="mt-1 text-sm">{s.text}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {step > 0 && <NeuButton size="sm" onClick={() => setStep(step - 1)}>{t("Zpět")}</NeuButton>}
            {step < TOUR_STEPS.length - 1 && <NeuButton size="sm" onClick={() => setStep(step + 1)}>{t("Další")}</NeuButton>}
            <Link to={s.target} className="nm-btn inline-flex items-center justify-center rounded-full px-4 py-2 text-[13px] font-medium">{t("Vyzkoušet")}</Link>
            <NeuButton size="sm" onClick={() => { markTourDone(); setOpen(false); }}>{t("Ukončit")}</NeuButton>
          </div>
          <div className="mt-4">
            <PwaCheckPanel />
          </div>
          <div className="mt-4">
            <ShortcutsHelpSurge />
          </div>
        </NeuCard>
      </motion.div>
    </div>
  );
}

export function ShortcutsHelpSurge() {
  const { t } = useI18n();
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("KLÁVESOVÉ ZKRATKY")}</p>
      <ul className="mt-2 space-y-1 text-sm">{SHORTCUTS.map((s) => <li key={s.keys}><code className="nm-inset rounded-lg px-2 py-0.5 mono text-xs">{s.keys}</code> — {s.action}</li>)}</ul>
    </NeuCard>
  );
}

export function PwaCheckPanel() {
  const { t } = useI18n();
  const [checks, setChecks] = useState<PwaCheck[]>([]);
  return (
    <NeuCard className="p-6 @max-[15rem]/tour:px-(--sp-2)">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("PWA / OFFLINE")}</p>
      <h2 className="mt-1 text-lg font-extrabold">{t("Kontrola offline připravenosti")}</h2>
      <NeuButton
        className="mt-3 max-w-full [&>span]:min-w-0 @max-[15rem]/tour:w-full @max-[15rem]/tour:px-(--sp-2)"
        size="sm"
        onClick={() => { void pwaReadiness().then(setChecks).catch(() => { /* selhání kontroly ponechá aktuální výsledky */ }); }}
      >
        {t("Zkontrolovat")}
      </NeuButton>
      <ul className="mt-2 space-y-1 text-sm">{checks.map((c) => <li key={c.label}>{c.ok ? "✅" : "⚠️"} <b>{c.label}:</b> {c.hint}</li>)}</ul>
      {checks.length === 0 && <p className="mt-2 text-xs text-[var(--nm-muted)]">{t("Manifest už je v projektu — ověř i service worker pro plný offline režim.")}</p>}
    </NeuCard>
  );
}

export const OnboardingTour = memo(OnboardingTourInner);
