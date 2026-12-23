import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import DarkMatterPage from "../DarkMatterPage";
import { useI18n } from "@/lib/i18n/store";

describe("DarkMatterPage", () => {
  it("renders the rotation-curve lab and switches to lensing", () => {
    useI18n.setState({ language: "cs" });
    render(<MemoryRouter initialEntries={["/dark-matter"]}><DarkMatterPage /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: "Laboratoř temné hmoty" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Rotační křivka" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Čočkování" }));
    expect(screen.getByRole("img", { name: "Einsteinův poloměr" })).toBeInTheDocument();
  });
});
