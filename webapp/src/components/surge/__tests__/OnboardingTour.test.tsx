import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { OnboardingTour, PwaCheckPanel } from "../OnboardingTour";
import { TOUR_STEPS, pwaReadiness } from "@/lib/surge";

vi.mock("@/lib/surge", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/surge")>();
  return {
    ...actual,
    pwaReadiness: vi.fn().mockRejectedValue(new Error("readiness failed")),
  };
});

async function flush() {
  await act(async () => {
    await Promise.resolve();
    await new Promise((r) => setTimeout(r, 0));
  });
}

describe("OnboardingTour targets and mounted panels", () => {
  it("points every step at an existing route (/lab, /prehled, /research)", () => {
    expect(TOUR_STEPS.map((s) => s.target)).toEqual([
      "/prehled",
      "/lab",
      "/lab",
      "/lab",
      "/research",
    ]);
  });

  it("renders the step link on every step and mounts PWA + shortcuts panels", () => {
    localStorage.removeItem("surge-tour-done-v1");
    render(
      <MemoryRouter>
        <OnboardingTour />
      </MemoryRouter>,
    );

    // First step already links somewhere real (previously only the last step did).
    expect(screen.getByRole("link", { name: "Vyzkoušet" })).toHaveAttribute("href", "/prehled");
    // PwaCheckPanel + ShortcutsHelpSurge are mounted inside the tour panel.
    expect(screen.getByText("Kontrola offline připravenosti")).toBeInTheDocument();
    expect(screen.getByText(/Command paleta/)).toBeInTheDocument();
    expect(screen.queryByText(/Ctrl\/Cmd \+ P/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Další" }));
    expect(screen.getByRole("link", { name: "Vyzkoušet" })).toHaveAttribute("href", "/lab");
  });
});

describe("PwaCheckPanel readiness failure", () => {
  it("keeps checks empty and reports no unhandled rejection when pwaReadiness rejects", async () => {
    const rejections: unknown[] = [];
    const onUnhandled = (e: PromiseRejectionEvent) => rejections.push(e.reason);
    // See LightcurveLab.test.tsx: jsdom does not bridge to window events here.
    const onProcessUnhandled = (reason: unknown) => rejections.push(reason);
    window.addEventListener("unhandledrejection", onUnhandled);
    process.on("unhandledRejection", onProcessUnhandled);
    try {
      render(<PwaCheckPanel />);
      fireEvent.click(screen.getByRole("button", { name: "Zkontrolovat" }));
      await flush();

      expect(
        screen.getByText(/Manifest už je v projektu/),
      ).toBeInTheDocument();
      expect(rejections).toEqual([]);
    } finally {
      window.removeEventListener("unhandledrejection", onUnhandled);
      process.removeListener("unhandledRejection", onProcessUnhandled);
    }
  });

  it("keeps previously displayed checks when a later check rejects", async () => {
    vi.mocked(pwaReadiness)
      .mockResolvedValueOnce([{ label: "Web manifest", ok: true, hint: "Manifest nalezen." }])
      .mockRejectedValueOnce(new Error("readiness failed"));
    render(<PwaCheckPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Zkontrolovat" }));
    await flush();
    expect(screen.getByText(/Web manifest/)).toBeInTheDocument();
    expect(screen.getByText(/Manifest nalezen/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Zkontrolovat" }));
    await flush();

    expect(screen.getByText(/Web manifest/)).toBeInTheDocument();
    expect(screen.getByText(/Manifest nalezen/)).toBeInTheDocument();
    expect(screen.queryByText(/Manifest už je v projektu/)).toBeNull();
  });
});
