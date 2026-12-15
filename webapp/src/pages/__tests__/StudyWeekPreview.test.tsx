import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { expect, it, vi } from "vitest";
import { StudyWeekIndex } from "@/components/studies/StudyWeekIndex";
import type { Week } from "@/lib/types";

const lesson = (id: number, status: Week["status"], number: string): Week => ({
  id, status, number, title: `Lesson ${id}`, goal: `Goal ${id}`, topic: "Topic",
});
const plan = [lesson(2, "todo", "02"), lesson(9, "in-progress", "09"), lesson(37, "in-progress", "04")];

function Location() {
  const { search, hash, state, key } = useLocation();
  const go = useNavigate();
  return <>
    <span data-testid="address" data-entry={key} data-origin={state?.origin}>{search}{hash}</span>
    <button onClick={() => go(-1)}>Back</button>
  </>;
}

function view(request: string) {
  const open = vi.fn();
  const { pathname, search, hash } = new URL("/studies" + request, "https://example.test");
  const entry = { pathname, search, hash, state: { origin: "today" } };
  const tree = (weeks: Week[]) => (
    <MemoryRouter initialEntries={["/studies?week=2", entry]}>
      <StudyWeekIndex weeks={weeks} progress={0} labels={{ todo: "New", "in-progress": "Active", done: "Done" }} onOpen={open} />
      <Location />
    </MemoryRouter>
  );
  const { rerender } = render(tree(plan));
  return { open, update: (weeks: Week[]) => rerender(tree(weeks)) };
}

it("matches an explicit ID, not display number or array position, without opening a lesson", () => {
  const { open } = view("?week=37");
  expect(screen.getByRole("heading")).toHaveTextContent("Lesson 37");
  expect(screen.getByText(/Goal 37/)).toBeVisible();
  expect(screen.getByRole("button", { pressed: true })).toHaveTextContent("04");
  expect(open).not.toHaveBeenCalled();
});

it("does not rewrite or refocus on a reordered plan or a changed status", () => {
  const { open, update } = view("?week=9");
  const entry = screen.getByTestId("address").dataset.entry;
  const back = screen.getByText("Back");
  back.focus();
  update([plan[2], plan[0], { ...plan[1], status: "todo" }]);
  expect(screen.getByRole("heading")).toHaveTextContent("Lesson 9");
  expect(screen.getByTestId("address").dataset.entry).toBe(entry);
  expect(back).toHaveFocus();
  expect(open).not.toHaveBeenCalled();
});

it("replaces only the linked selection on a deliberate preview and honors Back", async () => {
  const { open } = view("?tag=a&week=9&tag=b#anchor");
  const current = screen.getByRole("button", { pressed: true });
  const entry = screen.getByTestId("address").dataset.entry;
  current.focus();
  expect(screen.getByTestId("address").dataset.entry).toBe(entry);
  expect(screen.getByTestId("address")).toHaveTextContent("?tag=a&week=9&tag=b#anchor");
  fireEvent.keyDown(current, { key: "ArrowRight" });
  expect(await screen.findByText("Lesson 37")).toBeVisible();
  expect(screen.getByRole("button", { pressed: true })).toHaveFocus();
  expect(screen.getByTestId("address")).toHaveTextContent("?tag=a&week=37&tag=b#anchor");
  expect(screen.getByTestId("address")).toHaveAttribute("data-origin", "today");
  fireEvent.click(screen.getByText("Back"));
  expect(await screen.findByText("Lesson 2")).toBeVisible();
  expect(open).not.toHaveBeenCalled();
});

it.each(["", "?week=", "?week=0", "?week=4", "?week=037", "?week=37.0", "?week=37e0", "?week=37&week=9"])(
  "missing, unknown or ambiguous links leave the default and manual previews local (%s)", search => {
    view(search);
    expect(screen.getByRole("heading")).toHaveTextContent("Lesson 9");
    fireEvent.click(screen.getByText("04"));
    expect(screen.getByRole("heading")).toHaveTextContent("Lesson 37");
    expect(screen.getByTestId("address").textContent).toBe(search);
  },
);
