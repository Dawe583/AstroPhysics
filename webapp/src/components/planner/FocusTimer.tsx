import { useEffect, useRef, useState } from "react";
import { Timer, Play, Pause, ArrowClockwise } from "@/lib/icons";
import { NeuCard, NeuButton } from "@/components/ui";
import { logStudyActivity } from "@/lib/planner/activity";

const FOCUS_KEY = "astrophysics-focus-timer-v1";
const FOCUS_LEN = 25 * 60;
const BREAK_LEN = 5 * 60;

interface Persisted { mode: "focus" | "break"; left: number; running: boolean; savedAt: number; doneToday: number }

function load(): Persisted | null {
  try {
    const raw = localStorage.getItem(FOCUS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Persisted;
  } catch { return null; }
}

export function FocusTimer({ compact = false }: { compact?: boolean }) {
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
  const iv = useRef<number | null>(null);

  useEffect(() => {
    const onRemoteStart = () => setRunning(true);
    window.addEventListener("planner-focus-start", onRemoteStart);
    return () => window.removeEventListener("planner-focus-start", onRemoteStart);
  }, []);

  useEffect(() => {
    try {
      const payload: Persisted = { mode, left, running, savedAt: Date.now(), doneToday };
      localStorage.setItem(FOCUS_KEY, JSON.stringify(payload));
    } catch { /* noop */ }
  }, [mode, left, running, doneToday]);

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
              try { new Notification("Fokus hotov!", { body: "Dej si 5 minut pauzu." }); } catch { /* noop */ }
            } else {
              window.alert("Fokus 25 min hotov! Dej si pauzu.");
            }
            setMode("break"); return BREAK_LEN;
          }
          setMode("focus"); return FOCUS_LEN;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (iv.current) window.clearInterval(iv.current); };
  }, [running, mode]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  const body = (
    <>
      <div className="flex items-center gap-2">
        <Timer size={18} className="text-[var(--nm-accent)]" weight="bold" />
        <span className="text-sm font-bold">{mode === "focus" ? "Fokus 25" : "Pauza 5"}</span>
        <span className="nm-pill ml-auto px-2 py-0.5 text-[10px]">dnes {doneToday}×</span>
      </div>
      <div className="mono tnum text-center text-4xl font-extrabold tracking-tight">{mm}:{ss}</div>
      <div className="flex flex-wrap justify-center gap-2">
        <NeuButton size="sm" variant="primary" icon={running ? Pause : Play} onClick={() => {
          if ("Notification" in window && Notification.permission === "default") {
            // Rejection ignored: the finish-time alert fallback remains.
            try { void Notification.requestPermission().catch(() => {}); } catch { /* noop */ }
          }
          setRunning((r) => !r);
        }}>
          {running ? "Pozastavit" : "Spustit"}
        </NeuButton>
        <NeuButton size="sm" icon={ArrowClockwise} onClick={() => { setRunning(false); setLeft(mode === "focus" ? FOCUS_LEN : BREAK_LEN); }}>
          Vynulovat
        </NeuButton>
        <NeuButton size="sm" onClick={() => { setRunning(false); setMode((m) => (m === "focus" ? "break" : "focus")); setLeft(mode === "focus" ? BREAK_LEN : FOCUS_LEN); }}>
          {mode === "focus" ? "Pauza" : "Fokus"}
        </NeuButton>
      </div>
    </>
  );

  if (compact) return <div className="flex flex-col gap-2">{body}</div>;
  return <NeuCard variant="raised" className="flex flex-col gap-3 p-6">{body}</NeuCard>;
}
