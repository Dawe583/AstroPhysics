import { useCallback, useEffect, useRef, useState } from "react";
import { Timer, Play, Pause, ArrowClockwise } from "@/lib/icons";
import { NeuCard, NeuButton } from "@/components/ui";
import { logStudyActivity } from "@/lib/planner/activity";
import { useI18n } from "@/lib/i18n";
import { SuccessBurst } from "./SuccessBurst";

const FOCUS_KEY = "astrophysics-focus-timer-v1";
const FOCUS_LEN = 25 * 60;
const BREAK_LEN = 5 * 60;
const PERSIST_MIN_MS = 10_000;

interface Persisted { mode: "focus" | "break"; left: number; running: boolean; savedAt: number; doneToday: number }

function load(): Persisted | null {
  try {
    const raw = localStorage.getItem(FOCUS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Persisted;
  } catch { return null; }
}

export function FocusTimer({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [initial] = useState(() => {
    const p = load();
    if (!p) return { mode: "focus" as const, left: FOCUS_LEN, running: false, doneToday: 0 };
    const elapsed = p.running ? Math.floor((Date.now() - p.savedAt) / 1000) : 0;
    const left = p.running ? Math.max(0, p.left - elapsed) : p.left;
    return { mode: p.mode, left, running: p.running && left > 0, doneToday: p.doneToday ?? 0 };
  });
  const [mode, setMode] = useState(initial.mode);
  const [left, setLeft] = useState(initial.left);
  const [running, setRunning] = useState(initial.running);
  const [doneToday, setDoneToday] = useState(initial.doneToday);
  const [celebrate, setCelebrate] = useState(false);
  const [doneSeen, setDoneSeen] = useState(doneToday);
  const [runningSeen, setRunningSeen] = useState(running);
  const iv = useRef<number | null>(null);

  if (doneSeen !== doneToday) {
    setDoneSeen(doneToday);
    if (doneToday > doneSeen) setCelebrate(true);
  }
  if (runningSeen !== running) {
    setRunningSeen(running);
    if (running) setCelebrate(false);
  }

  useEffect(() => {
    const onRemoteStart = () => setRunning(true);
    window.addEventListener("planner-focus-start", onRemoteStart);
    return () => window.removeEventListener("planner-focus-start", onRemoteStart);
  }, []);

  // F7: while running, persist at most 1x/10s instead of every 1s tick.
  // Pause/mode-change/finish transitions (running/mode/doneToday changed
  // vs the last persisted snapshot, or any state while not running)
  // persist immediately; pagehide/unmount flush the latest snapshot
  // (same pagehide pattern as useDashboard initStore). Restore math is
  // unchanged: the lazy initializer recomputes elapsed from savedAt, so
  // a snapshot stale by <=10s bounds reload error to <=10s of elapsed.
  const lastPersistRef = useRef<{ at: number; mode: "focus" | "break"; running: boolean; doneToday: number } | null>(null);
  const latestRef = useRef<Omit<Persisted, "savedAt">>({ mode: initial.mode, left: initial.left, running: initial.running, doneToday: initial.doneToday });

  const persistNow = useCallback(() => {
    try {
      const latest = latestRef.current;
      const payload: Persisted = { mode: latest.mode, left: latest.left, running: latest.running, savedAt: Date.now(), doneToday: latest.doneToday };
      localStorage.setItem(FOCUS_KEY, JSON.stringify(payload));
      lastPersistRef.current = { at: payload.savedAt, mode: latest.mode, running: latest.running, doneToday: latest.doneToday };
    } catch { /* noop */ }
  }, []);

  useEffect(() => {
    latestRef.current = { mode, left, running, doneToday };
    const last = lastPersistRef.current;
    const transition = !last || last.mode !== mode || last.running !== running || last.doneToday !== doneToday;
    if (running && !transition && last && Date.now() - last.at < PERSIST_MIN_MS) return;
    persistNow();
  }, [mode, left, running, doneToday, persistNow]);

  useEffect(() => {
    const flush = () => persistNow();
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("pagehide", flush); flush(); };
  }, [persistNow]);

  useEffect(() => {
    if (!running) { if (iv.current) window.clearInterval(iv.current); iv.current = null; return; }
    iv.current = window.setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(iv.current ?? undefined); iv.current = null;
          setRunning(false);
          if (mode === "focus") {
            setDoneToday((d) => d + 1);
            logStudyActivity(1);
            try { void new AudioContext().close().catch(() => {}); } catch { /* noop */ }
            if ("Notification" in window && Notification.permission === "granted") {
              try { new Notification(t("Fokus hotov!"), { body: t("Dej si 5 minut pauzu.") }); } catch { /* noop */ }
            } else {
              window.alert(t("Fokus 25\u00A0min hotov! Dej si pauzu."));
            }
            setMode("break"); return BREAK_LEN;
          }
          setMode("focus"); return FOCUS_LEN;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (iv.current) window.clearInterval(iv.current); };
  }, [running, mode, t]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  const body = (
    <>
      <div className="flex items-center gap-2">
        <Timer size={18} className="text-[var(--nm-accent)]" weight="bold" />
        <span className="text-sm font-bold">{mode === "focus" ? t("Fokus 25") : t("Pauza 5")}</span>
        <span className="nm-pill ml-auto px-2 py-0.5 text-[10px]">{t("dnes {count}×", { count: String(doneToday) })}</span>
      </div>
      <div className="relative">
        <div className="mono tnum text-center text-4xl font-extrabold tracking-tight">{mm}:{ss}</div>
        <SuccessBurst active={celebrate} className="right-0 top-1/2 -translate-y-1/2" />
      </div>
      <div className="flex snap-x snap-proximity gap-2 overflow-x-auto overscroll-x-contain pb-1 motion-safe:scroll-smooth">
        <div className="mx-auto flex w-max flex-none gap-2">
          <NeuButton size="sm" variant="primary" icon={running ? Pause : Play} className="snap-start" onClick={() => {
            if ("Notification" in window && Notification.permission === "default") {
              // Rejection ignored: the finish-time alert fallback remains.
              try { void Notification.requestPermission().catch(() => {}); } catch { /* noop */ }
            }
            setRunning((r) => !r);
          }}>
            {running ? t("Pozastavit") : t("Spustit")}
          </NeuButton>
          <NeuButton size="sm" icon={ArrowClockwise} className="snap-start" onClick={() => { setRunning(false); setLeft(mode === "focus" ? FOCUS_LEN : BREAK_LEN); }}>
            {t("Vynulovat")}
          </NeuButton>
          <NeuButton size="sm" className="snap-start" onClick={() => { setRunning(false); setMode((m) => (m === "focus" ? "break" : "focus")); setLeft(mode === "focus" ? BREAK_LEN : FOCUS_LEN); }}>
            {mode === "focus" ? t("Pauza") : t("Fokus")}
          </NeuButton>
        </div>
      </div>
    </>
  );

  if (compact) return <div className="flex min-w-0 flex-col gap-2">{body}</div>;
  return <NeuCard variant="raised" className="flex min-w-0 flex-col gap-3 p-6">{body}</NeuCard>;
}
