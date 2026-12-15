import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MonteCarloPiLab } from "./MonteCarloPiLab";

describe("MonteCarloPiLab", () => {
  it("supports deterministic manual batches and resets for the bias comparison", () => {
    render(<MonteCarloPiLab />);
    expect(screen.getByTestId("mc-samples").textContent).toBe("0");
    fireEvent.click(screen.getByRole("button", { name: "Přidat 100 bodů" }));
    expect(screen.getByTestId("mc-samples").textContent).toBe("100");
    const firstEstimate = screen.getByLabelText("Odhad pí").textContent;

    fireEvent.click(screen.getByRole("button", { name: "Restart se seedem" }));
    fireEvent.click(screen.getByRole("button", { name: "Přidat 100 bodů" }));
    expect(screen.getByLabelText("Odhad pí").textContent).toBe(firstEstimate);

    fireEvent.click(screen.getByRole("checkbox", { name: "Ukázat systematickou chybu" }));
    expect(screen.getByTestId("mc-samples").textContent).toBe("0");
    expect(screen.getByText(/Více vzorků zmenší náhodnou chybu/)).toBeTruthy();
    expect(screen.getByRole("img", { name: /Náhodné body v jednotkovém čtverci/ })).toBeTruthy();
  });

  it("pauses a cleared seed without losing the current sequence or using zero", () => {
    vi.useFakeTimers();
    try {
      render(<MonteCarloPiLab />);
      const seed = screen.getByRole("spinbutton", { name: "Seed pro opakování" });
      const run = screen.getByRole("button", { name: "Spustit simulaci" });
      const batch = screen.getByRole("button", { name: "Přidat 100 bodů" });
      const target = screen.getByRole("combobox");
      const bias = screen.getByRole("checkbox");
      const result = screen.getByTestId("mc-samples");
      const change = (value: string) => fireEvent.change(seed, { target: { value } });
      expect(seed).toHaveValue(42);
      fireEvent.click(batch);
      fireEvent.click(run);
      change("");
      expect(seed).toHaveAttribute("aria-invalid", "true");
      expect(seed).toHaveAccessibleDescription(/celé číslo.*42/);
      expect(seed).not.toHaveValue();
      for (const control of [target, bias, run, batch, screen.getByRole("button", { name: "Přidat 1 bod" }),
        screen.getByRole("button", { name: "Restart se seedem" })]) {
        expect(control).toBeDisabled();
      }
      act(() => { vi.advanceTimersByTime(500); });
      expect(result).toHaveTextContent("100");
      expect(screen.getByLabelText("Počet bodů uvnitř")).toHaveTextContent("82");

      // Re-entering 42 one digit at a time must not silently restart it from 4.
      change("4");
      change("42");
      expect(seed).not.toHaveAttribute("aria-describedby");
      expect(target).toBeEnabled();
      expect(bias).toBeEnabled();
      expect(run).toBeEnabled();
      act(() => { vi.advanceTimersByTime(500); });
      expect(result).toHaveTextContent("100");
      for (let i = 0; i < 9; i++) fireEvent.click(batch);
      expect(screen.getByLabelText("Počet bodů uvnitř")).toHaveTextContent("784");

      change("");
      change("0");
      expect(seed).toHaveValue(0);
      expect(result).toHaveTextContent(/^0$/);
      for (let i = 0; i < 10; i++) fireEvent.click(batch);
      expect(screen.getByLabelText("Počet bodů uvnitř")).toHaveTextContent("760");
      expect(screen.getByLabelText("Odhad pí")).toHaveTextContent("3,04");
    } finally {
      vi.useRealTimers();
    }
  });

  it("distinguishes missing and out-of-range drafts from both inclusive seed limits", () => {
    render(<MonteCarloPiLab />);
    const seed = screen.getByRole("spinbutton");
    const step = screen.getByRole("button", { name: "Přidat 1 bod" });
    for (const value of ["", "-1", "0.5", "4294967296"]) {
      fireEvent.change(seed, { target: { value } });
      expect(seed).toHaveAttribute("aria-invalid", "true");
      expect(seed).toHaveAccessibleDescription(/celé číslo/);
      expect(step).toBeDisabled();
      expect(screen.getByRole("combobox")).toBeEnabled();
    }
    for (const value of ["0", "4294967295", "1e3"]) {
      fireEvent.change(seed, { target: { value } });
      expect(seed).toHaveAttribute("aria-invalid", "false");
      expect(step).toBeEnabled();
    }
  });
});
