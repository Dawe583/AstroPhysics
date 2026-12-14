import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import { emptySrsStore, gradeCard, SRS_STORAGE_KEY } from "@/lib/learn/srs";
import { quizTopics } from "@/lib/learn/quizbank";
import LearnPage from "../LearnPage";

function Query() {
  return <code>{useLocation().search}</code>;
}

function open(entry: string) {
  render(<MemoryRouter initialEntries={[entry]}><LearnPage /><Query /></MemoryRouter>);
}

afterEach(() => {
  cleanup();
  localStorage.removeItem(SRS_STORAGE_KEY);
  useI18n.setState({ language: "cs" });
});

describe("quiz topic links", () => {
  it("uses the same topic ID in English and loads only the due cards", () => {
    useI18n.setState({ language: "en" });
    const saved = JSON.stringify(gradeCard(emptySrsStore(), "eq.schwarzschild", "good"));
    localStorage.setItem(SRS_STORAGE_KEY, saved);
    open("/learn?tab=quiz&topic=black-holes");
    expect(screen.getByRole("button", { name: "Black holes (1)", pressed: true })).toBeVisible();
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Hawkingova teplota");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    expect(screen.getByRole("button", { name: "Show answer" })).toBeVisible();
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBe(saved);
  });

  it.each(["", "unknown", "fermi&topic=glossary"])("falls back safely for topic=%s", (topic) => {
    const saved = JSON.stringify(gradeCard(emptySrsStore(), "eq.drake", "good"));
    localStorage.setItem(SRS_STORAGE_KEY, saved);
    open("/learn?topic=" + topic);
    expect(screen.getByText(/Téma z odkazu/)).toBeVisible();
    expect(screen.getByRole("button", { name: /^Vše \(/, pressed: true })).toBeVisible();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBe(saved);
  });

  it("gives every topic a distinct URL and clears just the filter for All", async () => {
    open("/learn?ref=notes");
    const [all, ...buttons] = within(screen.getByRole("group", { name: "Téma" })).getAllByRole("button");
    const ids = new Set<string>();
    for (const button of buttons) {
      fireEvent.click(button);
      await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "true"));
      ids.add(screen.getByText(/^\?ref=notes&tab=quiz&topic=[a-z-]+$/).textContent);
    }
    expect(ids.size).toBe(quizTopics().length);
    fireEvent.click(all);
    expect(await screen.findByText("?ref=notes&tab=quiz")).toBeInTheDocument();
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBeNull();
  });
});

describe("scientific atlas", () => {
  it.each([
    ["black-hole", "Black hole", "1906.11238"],
    ["wormhole", "Wormhole", "gr-qc/0502099"],
    ["dark-matter", "Dark matter", "astro-ph/0608407"],
  ])("opens the English %s lesson with its own evidence and worked example", (id, name, paper) => {
    useI18n.setState({ language: "en" });
    open("/learn?tab=atlas&lesson=" + id);
    const lesson = screen.getByRole("article");
    expect(screen.getByRole("button", { name, pressed: true })).toHaveAttribute("aria-controls", lesson.id);
    expect(within(lesson).getByRole("heading", { level: 3 })).toHaveTextContent(name);
    expect(within(lesson).getByRole("figure")).toBeVisible();
    expect(within(lesson).getByText(/^Example:/)).toBeVisible();
    expect(lesson.querySelector('a[href="https://arxiv.org/abs/' + paper + '"]')).toBeVisible();
    expect(lesson).not.toHaveTextContent("$");
    expect(lesson).not.toHaveTextContent(/Otázka|Příklad|Co měříme/);
    expect(screen.queryByText(/PDG 2024/)).not.toBeInTheDocument();
  });

  it.each(["", "constructor", "wormhole&lesson=dark-matter"])("recovers from lesson=%s without rewriting a quiz or its review history", async (lesson) => {
    const saved = JSON.stringify(gradeCard(emptySrsStore(), "eq.drake", "good"));
    localStorage.setItem(SRS_STORAGE_KEY, saved);
    open("/learn?ref=a&tab=atlas&topic=fermi&lesson=" + lesson + "&ref=b");
    expect(screen.getByText(/Lekce z odkazu/)).toBeVisible();
    const first = screen.getByRole("button", { name: "Černá díra", pressed: true });
    fireEvent.click(first);
    expect(await screen.findByText("?ref=a&tab=atlas&topic=fermi&lesson=black-hole&ref=b")).toBeVisible();
    expect(screen.queryByText(/Lekce z odkazu/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Temná hmota" }));
    expect(await screen.findByText("?ref=a&tab=atlas&topic=fermi&lesson=dark-matter&ref=b")).toBeVisible();
    expect(localStorage.getItem(SRS_STORAGE_KEY)).toBe(saved);
  });
});
