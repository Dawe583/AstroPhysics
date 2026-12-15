import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import fold from "@/data/trappist1-b-fold.json";
import { useI18n } from "@/lib/i18n/store";
import ObservatoryPage from "../ObservatoryPage";

afterEach(() => { act(() => useI18n.setState({ language: "cs" })); });

async function openTrials() {
  useI18n.setState({ language: "en" });
  const { container } = render(<MemoryRouter><ObservatoryPage /></MemoryRouter>);
  const details = container.querySelector<HTMLDetailsElement>(".obs-details")!;
  fireEvent.click(details.querySelector("summary")!);
  const reader = within(details);
  const field = await reader.findByRole("textbox", { name: "Trial number" });
  const jump = (value: string) => {
    fireEvent.change(field, { target: { value } });
    fireEvent.submit(field.closest("form")!);
  };
  return { reader, field, jump, slider: screen.getByRole("slider"), details };
}

it("reads the complete signed epoch grid in order, not the separate zero-offset fold", async () => {
  const { reader, slider, details } = await openTrials();
  const scan = fold.epoch_scan;
  fireEvent.change(slider, { target: { value: "0" } });
  const next = reader.getByRole("button", { name: "Next trials" });
  const previous = reader.getByRole("button", { name: "Previous trials" });
  expect(previous).toHaveAttribute("aria-disabled", "true");
  const actual: string[][] = [];
  for (let first = 0; first < scan.n_trials; first += 16) {
    if (first) fireEvent.click(next);
    const rows = details.querySelectorAll<HTMLTableRowElement>("tbody tr");
    expect(rows).toHaveLength(16);
    for (const row of Array.from(rows)) {
      actual.push(Array.from(row.cells, cell => cell.textContent!.trim()));
    }
  }
  expect(next).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(next);
  expect(slider).toHaveValue(String(scan.n_trials - 16));
  const signed = (n: number, precision: number) => (n < 0 ? "−" : "+") + Math.abs(n).toFixed(precision);
  expect(actual).toEqual(scan.offsets_min.map((x, i) => [
    String(i + 1), signed(x, 5), signed(scan.depths_pct[i], 6), scan.errors_pct[i].toFixed(6),
  ]));
});

it("rejects malformed or out-of-range trial numbers without moving the graph or losing a draft", async () => {
  const { reader, slider, field, jump } = await openTrials();
  jump("545");
  for (const text of ["", " ", "0", "-2", "7.5", "2e1", "1089"]) {
    jump(text);
    expect(field).toHaveValue(text);
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAccessibleDescription(reader.getByRole("alert").textContent!);
    expect(slider).toHaveValue("544");
    expect(reader.getByRole("button", { pressed: true })).toHaveTextContent("545");
  }
  jump("1088");
  expect(reader.queryByRole("alert")).toBeNull();
  expect(slider).toHaveValue("1087");
});

it("shares selection across locale, graph, table, pagination and reset", async () => {
  const { reader, slider, jump } = await openTrials();
  jump("16");
  expect(slider).toHaveValue("15");
  fireEvent.change(slider, { target: { value: "16" } });
  expect(reader.getByRole("button", { pressed: true })).toHaveTextContent("17");
  fireEvent.click(reader.getByRole("button", { name: "Trial 18" }));
  expect(slider).toHaveValue("17");
  fireEvent.click(reader.getByRole("button", { name: "Next trials" }));
  expect(slider).toHaveValue("33");
  fireEvent.click(reader.getByRole("button", { name: "Previous trials" }));
  expect(slider).toHaveValue("17");
  act(() => useI18n.setState({ language: "cs" }));
  expect(reader.getByRole("button", { pressed: true })).toHaveAccessibleName("Posun 18");
  fireEvent.click(screen.getByRole("button", { name: "Nejhlubší pokles" }));
  expect(slider).toHaveValue("621");
  expect(reader.getByRole("button", { pressed: true })).toHaveAccessibleName("Posun 622");
  expect(reader.getByRole("status")).toHaveTextContent("+154,20528 min");
  expect(reader.getByRole("status")).toHaveTextContent("−0,961041 ± 0,098803 %");
});
