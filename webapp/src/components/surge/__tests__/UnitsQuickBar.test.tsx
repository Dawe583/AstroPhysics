import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import { UnitsQuickBar } from "../UnitsQuickBar";

afterEach(() => { act(() => useI18n.setState({ language: "cs" })); });

it("honors zero, rejects a bad wavelength, then recomputes without stale output", () => {
  render(<UnitsQuickBar />);
  const input = screen.getByRole("textbox", { name: "Hodnota" });
  fireEvent.change(input, { target: { value: "0" } });
  expect(screen.queryByText("Chyba:")).not.toBeInTheDocument();
  expect(screen.getAllByText("0")).toHaveLength(3);

  fireEvent.change(screen.getByRole("combobox"), { target: { value: "wave-nm" } });
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription(/Vlnová délka musí být kladná/);
  const output = screen.getByRole("status");
  expect(output).not.toHaveTextContent(/AU|Hz|eV/);
  act(() => useI18n.setState({ language: "en" }));
  expect(output).toHaveTextContent("Wavelength must be positive.");

  fireEvent.change(input, { target: { value: "5,00e2" } });
  expect(input).not.toHaveAttribute("aria-invalid", "true");
  expect(output).toHaveTextContent("Photon energy (eV): 2.47968");
  expect(output).toHaveTextContent("Frequency (Hz): 5.99585e+14");
  act(() => useI18n.setState({ language: "cs" }));
  expect(output).toHaveTextContent("energie fotonu (eV): 2,47968");

  fireEvent.change(input, { target: { value: " " } });
  expect(output).toHaveTextContent("Zadej číslo.");
  expect(output).not.toHaveTextContent(/eV|Hz|NaN|Infinity/);
});
