import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ArchiveAuditHub } from "../ArchiveAuditHub";
import { useI18n } from "@/lib/i18n/store";

describe("ArchiveAuditHub", () => {
  it("quotes the December archive radii and Roman footprint counts", () => {
    useI18n.setState({ language: "cs" });
    render(<ArchiveAuditHub />);
    expect(screen.getByRole("heading", { name: "Archiv a audit" })).toBeInTheDocument();
    expect(screen.getByText("11.36 km")).toBeInTheDocument();
    expect(screen.getByText("13.892 km")).toBeInTheDocument();
    expect(screen.getByText("120 / 120")).toBeInTheDocument();
    expect(screen.getByText("4.496″")).toBeInTheDocument();
  });
});
