import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import { emptySrsStore, gradeCard, SRS_STORAGE_KEY } from "@/lib/learn/srs";
import LearnPage from "../LearnPage";

function openQuiz(url: string) {
  const router = createMemoryRouter([{ path: "/learn", element: <LearnPage /> }], { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  cleanup();
  localStorage.removeItem(SRS_STORAGE_KEY);
  useI18n.setState({ language: "cs" });
});

describe("quiz topic links", () => {
  it("uses the bank key, not the translated label, and clears only the topic filter", async () => {
    useI18n.setState({ language: "en" });
    const router = openQuiz("/learn?from=today");
    fireEvent.click(screen.getByRole("button", { name: /^Gravitational waves/ }));
    await screen.findByRole("heading", { name: /Chirp/ });
    const params = () => new URLSearchParams(router.state.location.search);
    expect(params().get("topic")).toBe("Gravitační vlny");
    expect(params().get("tab")).toBe("quiz");
    expect(router.state.historyAction).toBe("REPLACE");
    fireEvent.click(screen.getByRole("button", { name: /^All \(/ }));
    await screen.findByRole("button", { name: /^All \(/, pressed: true });
    expect(params().has("topic")).toBe(false);
    expect(params().get("from")).toBe("today");
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBeNull();
  });

  it("does not carry a revealed answer or a grading shortcut into another topic", async () => {
    openQuiz("/learn?tab=quiz&topic=Fermi");
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Drakeova rovnice");
    fireEvent.click(screen.getByRole("button", { name: "Ukázat odpověď" }));
    expect(screen.getByRole("button", { name: "Znovu" })).toHaveFocus();
    const next = screen.getByRole("button", { name: /^Gravitační vlny/ });
    next.focus();
    fireEvent.click(next);
    await screen.findByRole("heading", { name: /Chirp/ });
    expect(next).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Dobře" })).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: "3" });
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBeNull();
  });

  it("shows a completed topic in English without substituting an unrelated card or writing a review", () => {
    useI18n.setState({ language: "en" });
    const saved = JSON.stringify(gradeCard(emptySrsStore(), "eq.chirp", "good"));
    localStorage.setItem(SRS_STORAGE_KEY, saved);
    openQuiz("/learn?tab=quiz&topic=Gravita%C4%8Dn%C3%AD+vlny");
    expect(screen.getByRole("button", { name: "Gravitational waves (0)", pressed: true })).toBeVisible();
    expect(screen.getByRole("heading", { name: /nothing is due/ })).toBeVisible();
    expect(screen.getByRole("link", { name: /today/i })).toHaveAttribute("href", "/prehled");
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBe(saved);
  });

  it("explains an unknown topic, retains the saved plan and lets the reader clear the bad link", async () => {
    const saved = JSON.stringify(gradeCard(emptySrsStore(), "eq.drake", "good"));
    localStorage.setItem(SRS_STORAGE_KEY, saved);
    const router = openQuiz("/learn?tab=quiz&topic=unknown");
    expect(screen.getByText(/Téma z odkazu/)).toBeVisible();
    expect(screen.getByRole("button", { name: "Fermi (0)" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Vše \(/, pressed: true }));
    await waitFor(() => expect(screen.queryByText(/Téma z odkazu/)).not.toBeInTheDocument());
    expect(new URLSearchParams(router.state.location.search).has("topic")).toBe(false);
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBe(saved);
  });
});
