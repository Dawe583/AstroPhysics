import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import CompactObjectsPage from "../CompactObjectsPage";
import { useI18n } from "@/lib/i18n/store";

describe("CompactObjectsPage", () => {
  it("shows Kerr readouts and the labelled bounce cartoon", () => {
    useI18n.setState({ language: "cs" });
    render(<MemoryRouter initialEntries={["/compact-objects"]}><CompactObjectsPage /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1, name: "Kompaktní objekty" })).toBeInTheDocument();
    expect(screen.getByText("Vnější horizont r+")).toBeInTheDocument();
    expect(screen.getAllByText(/e\+/i).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("tab", { name: "Odraz bílé díry" }));
    expect(screen.getByRole("img", { name: "Odraz bílé díry" })).toBeInTheDocument();
    expect(screen.getByText(/teoretický model, ne pozorování/)).toBeInTheDocument();
  });
});
