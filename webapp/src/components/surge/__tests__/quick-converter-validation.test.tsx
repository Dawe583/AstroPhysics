import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import { quickConvert } from "@/lib/surge/unitsQuick";
import { UnitsQuickBar } from "../UnitsQuickBar";

afterEach(() => useI18n.setState({ language: "cs" }));

it("keeps an invalid wavelength editable, describes it in either language and recovers", () => {
  render(<UnitsQuickBar />);
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "wave-nm" } });
  const input = screen.getByRole("textbox");
  input.focus();
  for (const value of ["-500", "0"]) {
    fireEvent.change(input, { target: { value } });
    expect(screen.getByRole("list")).not.toHaveTextContent(/eV|Hz/);
    expect(input).toHaveValue(value);
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/Vlnová délka musí být kladná/);
  }
  act(() => useI18n.setState({ language: "en" }));
  expect(input).toHaveValue("0");
  expect(input).toHaveAccessibleDescription(/Wavelength must be positive/);
  fireEvent.change(input, { target: { value: "5,00e2" } });
  expect(input).not.toHaveAttribute("aria-invalid", "true");
  expect(input).not.toHaveAttribute("aria-describedby");
  expect(input).toHaveFocus();
  expect(screen.getByRole("list")).toHaveTextContent(/2\.47968.*5\.9958e\+14/);
});

it("distinguishes blank input from zero without disallowing signed angles", () => {
  render(<UnitsQuickBar />);
  const input = screen.getByRole("textbox");
  fireEvent.change(input, { target: { value: "  " } });
  expect(input).toHaveAccessibleDescription(/Zadej číslo/);
  fireEvent.change(input, { target: { value: "0" } });
  for (const value of ["length-km", "time-day", "angle-deg"]) {
    fireEvent.change(screen.getByRole("combobox"), { target: { value } });
    expect(screen.getAllByText("0.00000")).toHaveLength(3);
  }
  fireEvent.change(input, { target: { value: "-.5" } });
  expect(screen.getByRole("list")).toHaveTextContent(/-30\.0000.*-1800\.00/);
});

it("rejects malformed or out-of-range values without returning partial results", () => {
  for (const value of ["", "1e", "0x10", "1e-500", "1e999", NaN, Infinity]) {
    expect(quickConvert("length-km", value)).toMatchObject([{ invalid: true }]);
  }
  expect(quickConvert("wave-nm", 1e-300)).toMatchObject([{ invalid: true }]);
  expect(quickConvert("time-day", 1e305)).toMatchObject([{ invalid: true }]);
});
