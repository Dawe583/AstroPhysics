import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import CalcCard from "../CalcCard";
import { useDashboard } from "@/store";
import { useI18n } from "@/lib/i18n/store";

describe("CalcCard save note", () => {
  beforeEach(() => {
    useDashboard.setState({ notes: [] });
    useI18n.setState({ language: "cs" });
  });

  it("renders the save button in English when language is en", () => {
    useI18n.setState({ language: "en" });
    render(
      <CalcCard
        title="Testovací"
        formula={"r_s = \\frac{2GM}{c^2}"}
        explanation="popis"
        resultText="r_s = 3 km"
        noteText="m=1"
      >
        <span>pole</span>
      </CalcCard>,
    );

    expect(screen.getByRole("button", { name: /Save to note/ })).toBeTruthy();
  });

  it("wraps the formula in $…$ so the note renderer typesets it", () => {
    render(
      <CalcCard
        title="Testovací"
        formula={"r_s = \\frac{2GM}{c^2}"}
        explanation="popis"
        resultText="r_s = 3 km"
        noteText="m=1"
      >
        <span>pole</span>
      </CalcCard>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Uložit do poznámky/ }));

    const note = useDashboard.getState().notes.find((n) => n.title === "Lab: Testovací");
    expect(note?.content).toContain("$r_s = \\frac{2GM}{c^2}$");
  });
});
