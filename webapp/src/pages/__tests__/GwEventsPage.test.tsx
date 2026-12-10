import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import GwEventsPage from "../GwEventsPage";

describe("GwEventsPage a11y", () => {
  it("announces the selected event, labels sorts in full words and hides the quoted badge when remnant mass is null", () => {
    const { container } = render(<GwEventsPage />);

    expect(screen.getByRole("button", { name: /primární hmotnost ve slunečních hmotnostech/ })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Událost GW150914");

    const detail = container.querySelector("#gw-detail");
    const remnantKpi = detail?.querySelectorAll(".obs-kpi")[3];
    expect(remnantKpi?.textContent).toContain("quoted");

    fireEvent.click(screen.getByRole("button", { name: "GW170817" }));

    expect(screen.getByRole("status")).toHaveTextContent("Událost GW170817");
    expect(remnantKpi?.textContent).toContain("nevydáno");
    expect(remnantKpi?.textContent).not.toContain("quoted");
  });

  it("renders newly wired chrome in English when language is en", () => {
    useI18n.setState({ language: "en" });
    try {
      const { container } = render(<GwEventsPage />);

      expect(screen.getByRole("button", { name: /Sort by: primary mass in solar masses/ })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Event GW150914");

      fireEvent.click(screen.getByRole("button", { name: "GW170817" }));

      expect(screen.getByRole("status")).toHaveTextContent("Event GW170817");
      expect(container.querySelector("#gw-detail")?.textContent).toContain("Catalogue intervals");
      const remnantKpi = container.querySelector("#gw-detail")?.querySelectorAll(".obs-kpi")[3];
      expect(remnantKpi?.textContent).toContain("not issued");
    } finally {
      useI18n.setState({ language: "cs" });
    }
  });

  it("formats numbers with en-GB separators when language is en", () => {
    useI18n.setState({ language: "en" });
    try {
      const { container } = render(<GwEventsPage />);
      // First table row is GW150914 (m1 = 34.6); first KPI is catalogue chirp mass (mc = 27.9).
      expect(container.querySelector("tbody tr td")?.textContent).toBe("34.6");
      const kpiValue = container.querySelector("#gw-detail .obs-kpi-value")?.textContent ?? "";
      expect(kpiValue).toContain("27.9");
      expect(kpiValue).not.toContain("27,9");
    } finally {
      useI18n.setState({ language: "cs" });
    }
  });
});
