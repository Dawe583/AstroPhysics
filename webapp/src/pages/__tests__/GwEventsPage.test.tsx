import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
});
