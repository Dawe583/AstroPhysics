import { act, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import Shell from "../Shell";
import { useDashboard } from "@/store";
import { useI18n } from "@/lib/i18n/store";

describe("Shell document metadata", () => {
  beforeEach(() => {
    document.head.innerHTML = `
      <meta name="theme-color" content="#f3f2ed" media="(prefers-color-scheme: light)" />
      <meta name="theme-color" content="#0e151d" media="(prefers-color-scheme: dark)" />
      <meta name="description" content="AstroLab — reálná TESS fotometrie, exoplanety a výpočty v jedné offline-first aplikaci." />
    `;
    document.documentElement.lang = "cs";
    useDashboard.setState({ dark: false });
    useI18n.setState({ language: "en" });
  });

  it("keeps theme-color aligned with the selected app theme", async () => {
    render(<MemoryRouter><Shell /></MemoryRouter>);
    const themeColors = () => [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')]
      .map((meta) => meta.content);

    await waitFor(() => expect(themeColors()).toEqual(["#f3f2ed", "#f3f2ed"]));

    act(() => useDashboard.setState({ dark: true }));
    await waitFor(() => expect(themeColors()).toEqual(["#0e151d", "#0e151d"]));
  });

  it("applies the saved language to the document on mount", async () => {
    render(<MemoryRouter><Shell /></MemoryRouter>);
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
  });

  it("applies the localized description meta on mount", async () => {
    render(<MemoryRouter><Shell /></MemoryRouter>);
    await waitFor(() => expect(document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content)
      .toBe("AstroLab — real TESS photometry, exoplanets and calculations in one offline-first application."));
  });

  it("names the cosmic distance ladder consistently in the rail and page title", async () => {
    render(<MemoryRouter initialEntries={["/ladder"]}><Shell /></MemoryRouter>);
    await waitFor(() => expect(document.title).toBe("Distance ladder · AstroLab"));
    const rail = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(rail).getByRole("link", { name: "Distance ladder", current: "page" })).toHaveAttribute("href", "/ladder");

    act(() => useI18n.setState({ language: "cs" }));
    await waitFor(() => expect(document.title).toBe("Žebříček vzdáleností · AstroLab"));
    expect(within(rail).getByRole("link", { name: "Žebříček", current: "page" })).toHaveAttribute("href", "/ladder");
  });

  it("switches chrome and document title to English after a language change", async () => {
    useI18n.setState({ language: "cs" });
    render(<MemoryRouter><Shell /></MemoryRouter>);
    expect(screen.getByText("Přeskočit na obsah")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Hlavní navigace" })).toBeInTheDocument();

    act(() => useI18n.setState({ language: "en" }));

    await waitFor(() => expect(document.title).toBe("Observations · AstroLab"));
    expect(screen.getByText("Skip to content")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Search" })).toHaveAttribute("aria-keyshortcuts", "Control+k Meta+k");
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
  });
});
