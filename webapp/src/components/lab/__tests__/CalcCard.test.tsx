import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import CalcCard from "../CalcCard";
import {
  KeplerCalc, KeplerEquationCalc, PlanckSynodicCalc, EscapeCalc, RedshiftCalc,
  DistModCalc, EddingtonCalc, RocheCalc, WienCalc,
} from "../Calculators";
import WorkbenchCalcs, { AgnCalc, BlackHoleCalc, DilationCalc, ExoCalc, GwCalc } from "../WorkbenchCalcs";
import { markdownToNotes, notesToMarkdown } from "@/lib/research/noteFile";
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
        model="Schwarzschild"
        result={{ ok: true, text: "r_s = 3 km", note: "m=1" }}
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
        model="Schwarzschild"
        result={{ ok: true, text: "r_s = 3 km", note: "m=1" }}
      >
        <span>pole</span>
      </CalcCard>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Uložit do poznámky/ }));

    const note = useDashboard.getState().notes.find((n) => n.title === "Lab: Testovací");
    expect(note?.content).toContain("$r_s = \\frac{2GM}{c^2}$");
  });
});

describe("Uložení výsledku přístroje", () => {
  beforeEach(() => {
    useDashboard.setState({ notes: [] });
    useI18n.setState({ language: "cs" });
  });

  for (const language of ["cs", "en"] as const) {
    it.each([
      [KeplerCalc, 0, "-1"],
      [KeplerCalc, 0, ""],
      [KeplerCalc, 1, "x"],
      [KeplerCalc, 2, "0"],
      [KeplerEquationCalc, 1, "1"],
      [PlanckSynodicCalc, 1, "365.256"],
      [WienCalc, 0, "1e90"],
      [BlackHoleCalc, 0, ""],
      [AgnCalc, 1, "-0.5"],
      [AgnCalc, 1, "1e-10"],
      [ExoCalc, 0, "1.1"],
      [ExoCalc, 1, "-4"],
      [GwCalc, 2, "0"],
      [DilationCalc, 0, "1"],
    ] as const)(language + ": případ %#, neplatný vstup nesmí vytvořit poznámku", (Instrument, index, input) => {
      useI18n.setState({ language });
      render(<Instrument />);
      const save = screen.getByRole("button", { name: language === "en" ? "Save to note" : "Uložit do poznámky" });
      expect(save).toBeEnabled();
      fireEvent.change(screen.getAllByRole("spinbutton")[index], { target: { value: input } });
      expect(save).toBeDisabled();
      fireEvent.click(save);
      expect(useDashboard.getState().notes).toHaveLength(0);
    });

    it(language + ": z = 0 je platný výsledek, ne prázdná hodnota", () => {
      useI18n.setState({ language });
      render(<RedshiftCalc />);
      fireEvent.change(screen.getAllByRole("spinbutton")[0], { target: { value: "0" } });
      const save = screen.getByRole("button", { name: language === "en" ? "Save to note" : "Uložit do poznámky" });
      expect(save).toBeEnabled();
      fireEvent.click(save);
      const notes = useDashboard.getState().notes;
      expect(notes).toHaveLength(1);
      expect(notes[0].content).toContain("Hubble: 0.00000\u00a0Mpc");
      expect(notes[0].content).toContain("70\u00a0km/s/Mpc");
    });
  }

  it("oprava vstupu vynuluje potvrzení, zachová dřívější záznam a přepočte jazyk", () => {
    render(<KeplerCalc />);
    const axis = screen.getAllByRole("spinbutton")[0];
    const save = screen.getByRole("button", { name: "Uložit do poznámky" });
    fireEvent.click(save);
    expect(save).toHaveAccessibleName("Uloženo do poznámek");
    fireEvent.change(axis, { target: { value: "-1" } });
    expect(save).toBeDisabled();
    expect(save).toHaveAccessibleName("Uložit do poznámky");
    expect(screen.getByText(/Velká poloosa musí/)).toBeTruthy();
    act(() => useI18n.setState({ language: "en" }));
    expect(screen.getByText(/semi-major axis must be positive/i)).toBeTruthy();
    fireEvent.change(axis, { target: { value: "2.375" } });
    expect(save).toBeEnabled();
    expect(save).toHaveAccessibleName("Save to note");
    act(() => useI18n.setState({ language: "cs" }));
    expect(screen.getByText(/a z T:/)).toBeTruthy();
    fireEvent.click(save);
    const notes = useDashboard.getState().notes;
    expect(notes).toHaveLength(2);
    expect(notes[0].content).toContain("a=2.375\u00a0AU");
    expect(notes[1].content).toContain("a=1\u00a0AU");
    expect(notes[0].content).toMatch(/kruhov/i);
    expect(notes[0].tags).toContain("laboratoř");
  });

  it("všech 21 předvoleb má úplný záznam bez náhradních čísel, který přežije Markdown", () => {
    useI18n.setState({ language: "en" });
    render(<>
      <KeplerCalc /><KeplerEquationCalc /><PlanckSynodicCalc /><EscapeCalc /><RedshiftCalc />
      <DistModCalc /><EddingtonCalc /><RocheCalc /><WienCalc /><WorkbenchCalcs />
    </>);
    const saveButtons = screen.getAllByRole("button", { name: "Save to note" });
    expect(saveButtons).toHaveLength(21);
    for (const button of saveButtons) {
      expect(button, button.closest(".calc-card")?.querySelector("h3")?.textContent ?? "").toBeEnabled();
      fireEvent.click(button);
    }
    const notes = useDashboard.getState().notes;
    expect(notes).toHaveLength(21);
    expect(new Set(notes.map((note) => note.id)).size).toBe(21);
    for (const { content } of notes) {
      expect(content).toMatch(/^\$.+\$\n\nInputs: .+\n\nResult \(rounded\): .+\n\nModel assumptions: .+$/);
      expect(content).not.toMatch(/NaN|Infinity|= –/);
    }
    expect(markdownToNotes(notesToMarkdown(notes))).toEqual(
      notes.map(({ title, content, date, tags }) => ({ title, content, date, tags })),
    );
  });

  it("dvojí stisk nezdvojí poznámku, změna hodnoty umožní nové uložení", () => {
    render(<BlackHoleCalc />);
    const save = screen.getByRole("button", { name: "Uložit do poznámky" });
    fireEvent.click(save);
    fireEvent.click(save);
    expect(useDashboard.getState().notes).toHaveLength(1);
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "2" } });
    expect(save).toHaveAccessibleName("Uložit do poznámky");
    fireEvent.click(save);
    expect(useDashboard.getState().notes).toHaveLength(2);
  });
});
