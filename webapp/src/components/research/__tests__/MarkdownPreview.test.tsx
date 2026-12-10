import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MarkdownPreview from "../MarkdownPreview";
import { renderMarkdownLite } from "@/lib/research/markdown";

// Controllable mock: each source gets its own deferred promise so the test
// decides exactly when (and whether) a render lands.
vi.mock("@/lib/research/markdown", () => ({
  renderMarkdownLite: vi.fn(),
}));

type Deferred = {
  promise: Promise<string>;
  resolve: (value: string) => void;
  reject: (reason: unknown) => void;
};

function deferred(): Deferred {
  let resolve!: (value: string) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<string>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const mockedRender = vi.mocked(renderMarkdownLite);
const pending = new Map<string, Deferred>();

beforeEach(() => {
  pending.clear();
  mockedRender.mockReset();
  mockedRender.mockImplementation((source: string) => {
    const d = deferred();
    pending.set(source, d);
    return d.promise;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MarkdownPreview", () => {
  it("clears stale HTML and shows aria-busy placeholder when source switches A -> B", async () => {
    const { container, rerender } = render(<MarkdownPreview source="A" />);
    const shell = container.querySelector(".kh-preview");

    // Initial mount: empty + busy, no content yet.
    expect(shell).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Načítání náhledu…")).toBeInTheDocument();
    expect(screen.queryByText("AAA")).toBeNull();

    await act(async () => {
      pending.get("A")?.resolve('<p class="kh-p">AAA</p>');
    });
    expect(screen.getByText("AAA")).toBeInTheDocument();
    expect(shell).toHaveAttribute("aria-busy", "false");
    expect(screen.queryByText("Načítání náhledu…")).toBeNull();

    // Source switch: A's HTML must not stay visible while B renders.
    rerender(<MarkdownPreview source="B" />);
    expect(screen.queryByText("AAA")).toBeNull();
    expect(shell).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Načítání náhledu…")).toBeInTheDocument();

    await act(async () => {
      pending.get("B")?.resolve('<p class="kh-p">BBB</p>');
    });
    expect(screen.getByText("BBB")).toBeInTheDocument();
    expect(shell).toHaveAttribute("aria-busy", "false");
  });

  it("does not update state after unmount while a render is pending (cancellation flag)", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { unmount } = render(<MarkdownPreview source="C" />);
    unmount();

    await act(async () => {
      pending.get("C")?.resolve('<p class="kh-p">CCC</p>');
    });

    expect(document.body.textContent).not.toContain("CCC");
    const logged = errorSpy.mock.calls.flat().map(String).join(" ");
    expect(logged).not.toMatch(/not wrapped in act|unmounted component|state update/i);
  });

  it("shows the fallback paragraph when renderMarkdownLite rejects", async () => {
    const { container } = render(<MarkdownPreview source="BOOM" />);
    const shell = container.querySelector(".kh-preview");

    await act(async () => {
      pending.get("BOOM")?.reject(new Error("chunk failed"));
    });

    expect(screen.getByText("—")).toBeInTheDocument();
    expect(shell).toHaveAttribute("aria-busy", "false");
    expect(screen.queryByText("Načítání náhledu…")).toBeNull();
  });

  it("calls renderMarkdownLite exactly once per distinct source switch and not on same-source rerender", async () => {
    const callsFor = (value: string) =>
      mockedRender.mock.calls.filter(([s]) => s === value).length;
    const { rerender } = render(<MarkdownPreview source="A" />);
    expect(callsFor("A")).toBe(1);

    // Same-source rerender while pending must not re-call.
    rerender(<MarkdownPreview source="A" />);
    expect(callsFor("A")).toBe(1);

    await act(async () => {
      pending.get("A")?.resolve('<p class="kh-p">AAA</p>');
    });
    expect(screen.getByText("AAA")).toBeInTheDocument();

    // Same-source rerender after settling must not re-call either.
    rerender(<MarkdownPreview source="A" />);
    expect(callsFor("A")).toBe(1);

    rerender(<MarkdownPreview source="B" />);
    expect(callsFor("B")).toBe(1);
    expect(callsFor("A")).toBe(1);

    rerender(<MarkdownPreview source="B" />);
    expect(callsFor("B")).toBe(1);

    // Switching back is a new distinct switch: exactly one more call for A.
    rerender(<MarkdownPreview source="A" />);
    expect(callsFor("A")).toBe(2);
    expect(callsFor("B")).toBe(1);
    expect(mockedRender).toHaveBeenCalledTimes(3);

    await act(async () => {
      pending.get("A")?.resolve('<p class="kh-p">AAA2</p>');
    });
    expect(screen.getByText("AAA2")).toBeInTheDocument();
  });
});
