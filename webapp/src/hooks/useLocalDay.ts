import { useSyncExternalStore } from "react";

function localMidnight() {
  return new Date().setHours(0, 0, 0, 0);
}

function subscribe(notify: () => void) {
  let timer: number | undefined;
  function refresh() {
    window.clearTimeout(timer);
    if (document.hidden) return;
    // The next local midnight can be 23 or 25 hours away on DST transitions.
    const now = Date.now();
    const next = new Date(now).setHours(24, 0, 0, 0);
    timer = window.setTimeout(refresh, next - now);
    notify();
  }
  refresh();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("focus", refresh);
  window.addEventListener("pageshow", refresh);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", refresh);
    window.removeEventListener("focus", refresh);
    window.removeEventListener("pageshow", refresh);
  };
}

export function useLocalDay() {
  return useSyncExternalStore(subscribe, localMidnight, localMidnight);
}
