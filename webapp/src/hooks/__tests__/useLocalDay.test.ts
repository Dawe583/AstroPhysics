import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useLocalDay } from "../useLocalDay";

describe("useLocalDay", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("rearms a single timer at each local midnight", () => {
    vi.useFakeTimers();
    vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    vi.setSystemTime(new Date(2026, 11, 14, 23, 59, 59));
    const { result, unmount } = renderHook(useLocalDay, { reactStrictMode: true });
    expect(vi.getTimerCount()).toBe(1);
    act(() => { vi.advanceTimersByTime(999); });
    expect(result.current).toBe(+new Date(2026, 11, 14));
    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe(+new Date(2026, 11, 15));
    expect(vi.getTimerCount()).toBe(1);
    act(() => { vi.advanceTimersToNextTimer(); });
    expect(result.current).toBe(+new Date(2026, 11, 16));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops when hidden, catches up on return, and releases every listener", () => {
    vi.useFakeTimers();
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
    vi.setSystemTime(new Date(2026, 11, 14, 20));
    const { result, unmount } = renderHook(useLocalDay);
    hidden.mockReturnValue(true);
    act(() => { document.dispatchEvent(new Event("visibilitychange")); });
    expect(vi.getTimerCount()).toBe(0);
    vi.setSystemTime(new Date(2026, 11, 17, 7));
    hidden.mockReturnValue(false);
    act(() => { document.dispatchEvent(new Event("visibilitychange")); });
    expect(result.current).toBe(+new Date(2026, 11, 17));
    for (const [event, day] of [["focus", 18], ["pageshow", 19]] as const) {
      vi.setSystemTime(new Date(2026, 11, day, 8));
      act(() => { window.dispatchEvent(new Event(event)); });
      expect(result.current).toBe(+new Date(2026, 11, day));
      expect(vi.getTimerCount()).toBe(1);
    }
    unmount();
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("focus"));
    window.dispatchEvent(new Event("pageshow"));
    expect(vi.getTimerCount()).toBe(0);
  });
});
