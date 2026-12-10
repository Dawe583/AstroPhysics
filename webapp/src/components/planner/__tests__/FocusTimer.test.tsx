import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FocusTimer } from "../FocusTimer";

const FOCUS_KEY = "astrophysics-focus-timer-v1";

describe("FocusTimer permission rejection", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.removeItem(FOCUS_KEY);
    // @ts-expect-error test stub cleanup
    delete window.Notification;
    // @ts-expect-error test stub cleanup
    delete window.AudioContext;
  });

  it("handles a rejected requestPermission() and still toggles the timer", async () => {
    // Plain stub, not vi.fn(() => Promise.reject(...)): measured in this
    // environment, promises returned through a vi.fn mock are not reported
    // as unhandled, while a plain rejecting function is. Count calls manually.
    let requestPermissionCalls = 0;
    const requestPermission = () => {
      requestPermissionCalls += 1;
      return Promise.reject(new Error("permission failed"));
    };
    Object.defineProperty(window, "Notification", {
      configurable: true,
      writable: true,
      value: { permission: "default", requestPermission },
    });
    const rejections: unknown[] = [];
    const onUnhandled = (e: PromiseRejectionEvent) => rejections.push(e.reason);
    // Vitest/jsdom does not bridge Node unhandled rejections to window events
    // (measured: window collector stays empty, process collector captures),
    // so collect on both; the window listener is kept as specified.
    const onProcessUnhandled = (reason: unknown) => rejections.push(reason);
    window.addEventListener("unhandledrejection", onUnhandled);
    process.on("unhandledRejection", onProcessUnhandled);

    try {
      render(<FocusTimer />);
      const startButton = screen.getByRole("button", { name: /Start|Spustit/ });
      fireEvent.click(startButton);
      await act(async () => {
        await Promise.resolve();
        // Node reports unhandledRejection after a macrotask turn; 0ms was not
        // enough in this environment (measured with a scratch diagnostic).
        await new Promise((r) => setTimeout(r, 50));
      });

      expect(requestPermissionCalls).toBe(1);
      expect(screen.getByRole("button", { name: "Pozastavit" })).toBeInTheDocument();
      expect(rejections).toEqual([]);
    } finally {
      window.removeEventListener("unhandledrejection", onUnhandled);
      process.removeListener("unhandledRejection", onProcessUnhandled);
    }
  });

  it("handles a rejected AudioContext.close() on the finish path and still alerts", async () => {
    // Trigger: seed persisted state with 1s left and running=true; the lazy
    // initializer (FocusTimer.tsx:21-27) resumes it, and the 1s interval tick
    // takes the finish branch (:54-63). No duration prop exists.
    localStorage.setItem(FOCUS_KEY, JSON.stringify({
      mode: "focus", left: 1, running: true, savedAt: Date.now(), doneToday: 0,
    }));
    let closeCalls = 0;
    class RejectingAudioContext {
      close() {
        closeCalls += 1;
        return Promise.reject(new Error("close failed"));
      }
    }
    Object.defineProperty(window, "AudioContext", {
      configurable: true,
      writable: true,
      value: RejectingAudioContext,
    });
    const alertSpy = vi.fn();
    vi.stubGlobal("alert", alertSpy);
    const rejections: unknown[] = [];
    const onUnhandled = (e: PromiseRejectionEvent) => rejections.push(e.reason);
    const onProcessUnhandled = (reason: unknown) => rejections.push(reason);
    window.addEventListener("unhandledrejection", onUnhandled);
    process.on("unhandledRejection", onProcessUnhandled);

    try {
      render(<FocusTimer />);
      await waitFor(() => expect(alertSpy).toHaveBeenCalledTimes(1), { timeout: 3000 });
      await act(async () => {
        await new Promise((r) => setTimeout(r, 50));
      });

      expect(closeCalls).toBe(1);
      expect(alertSpy).toHaveBeenCalledWith("Fokus 25\u00A0min hotov! Dej si pauzu.");
      expect(screen.getByText("Pauza 5")).toBeInTheDocument();
      expect(screen.getByText("05:00")).toBeInTheDocument();
      expect(screen.getByText("dnes 1×")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Spustit" })).toBeInTheDocument();
      expect(rejections).toEqual([]);
    } finally {
      window.removeEventListener("unhandledrejection", onUnhandled);
      process.removeListener("unhandledRejection", onProcessUnhandled);
    }
  });

  it("throttles running persists to 1x/10s and persists immediately on pause", () => {
    // F7: pre-change behavior wrote localStorage on every 1s tick (3 ticks
    // = 3+ writes). Now running ticks within 10s of the last persisted
    // snapshot write nothing; the pause transition writes immediately.
    localStorage.removeItem(FOCUS_KEY);
    vi.useFakeTimers();
    const setItemSpy = vi.spyOn(localStorage, "setItem");
    const writes = () => setItemSpy.mock.calls.filter(([key]) => key === FOCUS_KEY).length;

    try {
      render(<FocusTimer />);
      fireEvent.click(screen.getByRole("button", { name: /Spustit/ }));
      const afterStart = writes();

      act(() => { vi.advanceTimersByTime(3_000); });
      expect(screen.getByText("24:57")).toBeInTheDocument();
      expect(writes()).toBe(afterStart);

      fireEvent.click(screen.getByRole("button", { name: "Pozastavit" }));
      expect(writes()).toBe(afterStart + 1);
      const saved = JSON.parse(localStorage.getItem(FOCUS_KEY) ?? "{}") as { running: boolean; left: number };
      expect(saved).toMatchObject({ running: false, left: 1497 });

      // Restart is itself a transition write; 3s more ticks write nothing,
      // the tick crossing 10s since that snapshot writes exactly once.
      fireEvent.click(screen.getByRole("button", { name: /Spustit/ }));
      const afterRestart = writes();
      expect(afterRestart).toBe(afterStart + 2);
      act(() => { vi.advanceTimersByTime(3_000); });
      expect(writes()).toBe(afterRestart);
      act(() => { vi.advanceTimersByTime(7_000); });
      expect(writes()).toBe(afterRestart + 1);
    } finally {
      vi.useRealTimers();
    }
  });
});
