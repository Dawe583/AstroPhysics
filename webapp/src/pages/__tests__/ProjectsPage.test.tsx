import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectsPage from "../ProjectsPage";
import { useDashboard } from "@/store";

describe("ProjectsPage add project", () => {
  it("creates a real project through the store instead of alerting", () => {
    const before = useDashboard.getState().projects.length;
    render(<ProjectsPage />);

    fireEvent.click(screen.getByRole("button", { name: /Přidat projekt/ }));

    const nameInput = screen.getByLabelText("Název nového projektu");
    fireEvent.change(nameInput, { target: { value: "Testovací projekt" } });
    fireEvent.click(screen.getByRole("button", { name: "Vytvořit projekt" }));

    const projects = useDashboard.getState().projects;
    expect(projects.length).toBe(before + 1);
    expect(projects.some((p) => p.name === "Testovací projekt")).toBe(true);
    expect(screen.getByText("Testovací projekt")).toBeInTheDocument();
  });

  it("shows the seed banner while seed projects are present", () => {
    render(<ProjectsPage />);
    expect(screen.getByText(/ukázkový studijní plán/)).toBeInTheDocument();
  });

  it("shows the create affordance in the empty state too", () => {
    const prev = useDashboard.getState().projects;
    useDashboard.setState({ projects: [] });
    try {
      render(<ProjectsPage />);
      expect(screen.getByText("Žádné projekty neodpovídají filtrům")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /Přidat projekt/ }));
      fireEvent.change(screen.getByLabelText("Název nového projektu"), { target: { value: "Empty state projekt" } });
      fireEvent.click(screen.getByRole("button", { name: "Vytvořit projekt" }));

      expect(useDashboard.getState().projects.some((p) => p.name === "Empty state projekt")).toBe(true);
    } finally {
      useDashboard.setState({ projects: prev });
    }
  });
});
