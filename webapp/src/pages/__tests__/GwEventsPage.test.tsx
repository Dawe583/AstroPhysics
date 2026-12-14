import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import GwEventsPage from "../GwEventsPage";

function renderPage(entry = "/gw") {
  return render(<MemoryRouter initialEntries={[entry]}><GwEventsPage /></MemoryRouter>);
}

describe("GwEventsPage a11y", () => {
  it("announces the linked event and marks its row", () => {
    renderPage("/gw?event=GW231123_135430");
    expect(screen.getByRole("status")).toHaveTextContent("Událost GW231123_135430");
    expect(screen.getByRole("button", { name: "GW231123_135430" })).toHaveAttribute("aria-pressed", "true");
  });

  it("explains an empty event link and marks the actual fallback row", () => {
    renderPage("/gw?event=");
    expect(screen.getByRole("status")).toHaveTextContent("Událost z odkazu není v tomto katalogu. Zobrazuje se GW150914.");
    expect(screen.getByRole("button", { name: "GW150914" })).toHaveAttribute("aria-pressed", "true");
  });

  it("uses the GWTC-2.1 table's event versions without replacing the table or paper citations", () => {
    const { container } = renderPage();
    const picker = screen.getByRole("combobox");
    const table = "https://gwosc.org/eventapi/html/GWTC-2.1-confident/";
    const links = () => Array.from(container.querySelectorAll<HTMLAnchorElement>(".record-citation a"), a => a.href);
    // Verified against the event links in the release table, not a shared current version.
    for (const [version, ids] of [
      [2, ["GW170823"]],
      [3, ["GW151226", "GW170104", "GW190425", "GW190814"]],
      [4, ["GW150914", "GW151012", "GW170608", "GW170814", "GW190412", "GW190521"]],
    ] as const) {
      for (const id of ids) {
        fireEvent.change(picker, { target: { value: id } });
        expect(links()).toEqual([`${table}${id}/v${version}/`, table]);
      }
    }
    for (const [id, paper] of [
      ["GW170817", "1811.12907"], ["GW200115_042309", "2111.03606"],
      ["GW230529_181500", "2508.18082"], ["GW230814_230901", "2508.18082"],
      ["GW231123_135430", "2508.18082"], ["GW250114_082203", "2605.27225"],
    ]) {
      fireEvent.change(picker, { target: { value: id } });
      expect(links()).toEqual(["https://arxiv.org/abs/" + paper]);
    }
  });

  it("preserves reported precision and computed endpoints without confusing them with offsets", () => {
    const { container } = renderPage();
    fireEvent.click(screen.getByRole("button", { name: "GW170817" }));
    const detail = container.querySelector("#gw-detail");
    expect(detail?.querySelector(".obs-kpi-value")).toHaveTextContent("1,186");
    expect(detail?.querySelector(".obs-intervals")).toHaveTextContent("1,185 – 1,187 M☉");
    expect(detail?.querySelector(".obs-intervals")).toHaveTextContent("25 – 47 Mpc");
    expect(screen.getByRole("row", { name: /GW170817/ })).toHaveTextContent("1,186");
    fireEvent.click(screen.getByRole("button", { name: "GW190521" }));
    expect(detail).toHaveTextContent("0,99989");
  });

  it("steps in the active table order and keeps the selected record across sorts", () => {
    const { container } = renderPage();
    const picker = screen.getByRole("combobox", { name: "Vybraná událost" });
    const sort = screen.getByRole("button", { name: /primární hmotnost ve slunečních hmotnostech/ });
    fireEvent.click(sort);
    expect(picker).toHaveValue("GW150914");
    fireEvent.change(picker, { target: { value: "GW170817" } });
    expect(screen.getByRole("button", { name: "Předchozí událost" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Další událost" }));
    expect(picker).toHaveValue("GW190425");
    expect(container.querySelector("tbody tr:nth-child(2) button")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(sort);
    expect(picker).toHaveValue("GW190425");
    fireEvent.click(screen.getByRole("button", { name: "Další událost" }));
    expect(picker).toHaveValue("GW170817");
    expect(screen.getByRole("button", { name: "Další událost" })).toBeDisabled();
  });

  it("announces the selected event, labels sorts in full words and hides the quoted badge when remnant mass is null", () => {
    const { container } = renderPage();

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
      const { container } = renderPage();

      expect(screen.getByRole("button", { name: /Sort by: primary mass in solar masses/ })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Event GW150914");

      fireEvent.click(screen.getByRole("button", { name: "GW170817" }));

      expect(screen.getByRole("status")).toHaveTextContent("Event GW170817");
      expect(container.querySelector("#gw-detail")?.textContent).toContain("Catalogue intervals");
      expect(container.querySelector("#gw-detail .obs-intervals")).toHaveTextContent("1.185 – 1.187 M☉");
      expect(container.querySelector("#gw-detail")).toHaveTextContent("source frame");
      expect(screen.getByRole("combobox", { name: "Selected event" })).toHaveValue("GW170817");
      expect(screen.getByRole("link", { name: "arXiv:1811.12907" })).toHaveAttribute("href", "https://arxiv.org/abs/1811.12907");
      const remnantKpi = container.querySelector("#gw-detail")?.querySelectorAll(".obs-kpi")[3];
      expect(remnantKpi?.textContent).toContain("not issued");
    } finally {
      useI18n.setState({ language: "cs" });
    }
  });

  it("formats numbers with en-GB separators when language is en", () => {
    useI18n.setState({ language: "en" });
    try {
      const { container } = renderPage();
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
