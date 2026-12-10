import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ResearchRadarPanel from "../ResearchRadarPanel";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("ResearchRadarPanel fetch timeout", () => {
  it("passes an AbortSignal to the radar fetch so a hung response cannot stick loading forever", async () => {
    let capturedSignal: AbortSignal | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: unknown, init?: RequestInit) => {
        capturedSignal = init?.signal ?? undefined;
        return new Promise(() => undefined);
      }),
    );

    render(<ResearchRadarPanel />);

    expect(vi.mocked(fetch)).toHaveBeenCalledWith("/api/research-radar", expect.anything());
    expect(capturedSignal).toBeInstanceOf(AbortSignal);
  });

  it("lands a timeout abort in the error state and clears loading", async () => {
    vi.useFakeTimers();
    // Force the AbortController fallback path in the timeout helper.
    vi.spyOn(AbortSignal, "timeout").mockImplementation(() => {
      throw new TypeError("AbortSignal.timeout is not a function");
    });
    vi.stubGlobal(
      "fetch",
      vi.fn((_url: unknown, init?: RequestInit) => new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
      })),
    );

    render(<ResearchRadarPanel />);
    expect(screen.getByRole("button", { name: /Načítám/ })).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });

    expect(screen.queryByRole("button", { name: /Načítám/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Obnovit/ })).toBeEnabled();
    expect(screen.getByText("Požadavek vypršel. Zkus to prosím znovu.")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/AbortError|aborted/);
  });
});
