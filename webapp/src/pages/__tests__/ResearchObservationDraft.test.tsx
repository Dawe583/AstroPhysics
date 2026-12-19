import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import { useDashboard } from "@/store";
import ResearchPage from "../ResearchPage";

const startingState = useDashboard.getState();
afterEach(() => {
  cleanup();
  useDashboard.setState(startingState, true);
});

const openPage = () => render(
  <MemoryRouter initialEntries={["/research?tab=pozorovani"]}><ResearchPage /></MemoryRouter>,
);
const objectField = () => screen.findByRole("textbox", { name: "Pozorovaný objekt" });
const returnFromNotes = async () => {
  fireEvent.keyDown(screen.getByRole("tab", { name: "Pozorování" }), { key: "Home" });
  expect(screen.getByRole("tab", { name: "Poznámky" })).toHaveAttribute("aria-selected", "true");
  fireEvent.click(screen.getByRole("tab", { name: "Pozorování" }));
  return objectField();
};

it("keeps all unsaved observation fields across Research tabs and saves only on request", async () => {
  useDashboard.setState({ observations: [] });
  openPage();
  fireEvent.change(await objectField(), { target: { value: "M42" } });
  for (const [label, value] of [
    ["Datum", "2026-01-03"], ["Dalekohled", "Dobson 200"], ["Podmínky", "jasno"],
    ["Výsledek nebo poznámka k pozorování", "Viditelná jen část."],
  ]) fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "částečně" }));

  expect(await returnFromNotes()).toHaveValue("M42");
  expect(screen.getByLabelText("Datum")).toHaveValue("2026-01-03");
  expect(screen.getByLabelText("Dalekohled")).toHaveValue("Dobson 200");
  expect(screen.getByLabelText("Podmínky")).toHaveValue("jasno");
  expect(screen.getByLabelText("Výsledek nebo poznámka k pozorování")).toHaveValue("Viditelná jen část.");
  expect(screen.getByRole("button", { name: "částečně", pressed: true })).toBeInTheDocument();
  expect(useDashboard.getState().observations).toHaveLength(0);

  fireEvent.click(screen.getByRole("button", { name: "Zapsat pozorování" }));
  expect(useDashboard.getState().observations).toEqual([{
    id: expect.any(String), object: "M42", date: "2026-01-03", telescope: "Dobson 200",
    conditions: "jasno", result: "částečně", note: "Viditelná jen část.",
  }]);
  expect(await returnFromNotes()).toHaveValue("");
  expect(screen.getByLabelText("Datum")).toHaveValue("2026-01-03");
  expect(screen.getByLabelText("Dalekohled")).toHaveValue("");
  expect(screen.getByLabelText("Podmínky")).toHaveValue("");
  expect(screen.getByLabelText("Výsledek nebo poznámka k pozorování")).toHaveValue("");
  expect(screen.getByRole("button", { name: "úspěch", pressed: true })).toBeInTheDocument();
});

it("does not revive an unsaved observation in a fresh Research page", async () => {
  useDashboard.setState({ observations: [] });
  const first = openPage();
  fireEvent.change(await objectField(), { target: { value: "Unsaved" } });
  first.unmount();
  openPage();
  expect(await objectField()).toHaveValue("");
  expect(useDashboard.getState().observations).toHaveLength(0);
});
