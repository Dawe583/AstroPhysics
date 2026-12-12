import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "../ErrorBoundary";
import { useI18n } from "@/lib/i18n/store";

const CS_HEADING = "Stránku se nepodařilo zobrazit";
const CS_BODY =
  "Zkuste to znovu. Pokud chyba trvá nebo se stránka nenačetla, obnovte ji. Obnovení nesmaže data uložená v tomto prohlížeči. Neuložené změny se mohou ztratit.";

describe("ErrorBoundary", () => {
  let reload: ReturnType<typeof vi.fn>;
  const originalLocation = window.location;

  beforeEach(() => {
    vi.clearAllMocks();
    useI18n.setState({ language: "cs" });
    vi.spyOn(console, "error").mockImplementation(() => {});
    reload = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      writable: true,
      value: { href: originalLocation.href, reload },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, "location", {
      configurable: true,
      writable: true,
      value: originalLocation,
    });
    useI18n.setState({ language: "cs" });
  });

  it("throwing child renders the CS alert with retry and reload buttons", () => {
    function Bomb(): never {
      throw new Error("boom");
    }
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: CS_HEADING })).toBeInTheDocument();
    expect(screen.getByText(CS_BODY)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zkusit znovu" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Obnovit stránku" })).toBeInTheDocument();
  });

  it.each([
    "Failed to fetch dynamically imported module: /assets/Page-abc.js",
    "Unable to preload CSS for https://example.test/assets/VizPage-abc.css",
  ])("asset load failure: retry reloads instead of resetting for %s", (message) => {
    function ChunkBomb(): never {
      throw new Error(message);
    }
    render(
      <ErrorBoundary>
        <ChunkBomb />
      </ErrorBoundary>,
    );
    expect(reload).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Zkusit znovu" }));
    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: CS_HEADING })).toBeInTheDocument();
  });

  it("wrapped chunk-load error via cause: primary retry reloads instead of resetting", () => {
    const wrapped = Object.assign(new Error("wrap"), {
      cause: "Failed to fetch dynamically imported module: /assets/Page-abc.js",
    });
    function WrappedChunkBomb(): never {
      throw wrapped;
    }
    render(
      <ErrorBoundary>
        <WrappedChunkBomb />
      </ErrorBoundary>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Zkusit znovu" }));
    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: CS_HEADING })).toBeInTheDocument();
  });

  it("generic error: primary retry resets and renders the recovered child", () => {
    let shouldThrow = true;
    function Flaky() {
      if (shouldThrow) throw new Error("generic boom");
      return <div>Recovered</div>;
    }
    render(
      <ErrorBoundary>
        <Flaky />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("heading", { name: CS_HEADING })).toBeInTheDocument();
    shouldThrow = false;
    fireEvent.click(screen.getByRole("button", { name: "Zkusit znovu" }));
    expect(screen.getByText("Recovered")).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });

  it("secondary button always reloads", () => {
    function Bomb(): never {
      throw new Error("boom");
    }
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Obnovit stránku" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("renders English strings in EN mode", () => {
    useI18n.setState({ language: "en" });
    function Bomb(): never {
      throw new Error("boom");
    }
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("heading", { name: "This page could not be displayed" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();
  });
});
