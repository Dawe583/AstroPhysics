import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
});
