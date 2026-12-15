import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import snapshot from "@/data/exo-mass-radius.json";
import { useI18n } from "@/lib/i18n/store";
import { ExoplanetPcaLab } from "../ExoplanetPcaLab";

describe("Week 4 · interpreting the exoplanet PCA", () => {
  const language = useI18n.getState().language;
  afterEach(() => {
    cleanup();
    useI18n.setState({ language });
  });

  it("counts catalogue rows without claiming two independent measurements", async () => {
    useI18n.setState({ language: "cs" });
    render(<ExoplanetPcaLab open onClose={() => {}} />);
    const dialog = screen.getByRole("dialog");
    await waitFor(() => expect(dialog.querySelectorAll("math")).toHaveLength(2));
    expect(dialog.querySelector("[aria-live=polite]")).not.toHaveTextContent("Planety s oběma měřeními");
    expect(dialog).toHaveTextContent("Řádky v analýze");
    expect(dialog).toHaveTextContent("dvě nezávislá měření");
    expect(dialog).toHaveTextContent("PSCompPars");
    expect(dialog.querySelector("time")).toHaveAttribute("datetime", "2026-12-08");
    expect(snapshot.source).toContain("sync query 2026-12-08");
    expect(screen.getByRole("link", { name: /NASA/ })).toHaveAttribute("href",
      "https://exoplanetarchive.ipac.caltech.edu/docs/pscp_calc.html");
  });

  it("reports all analyzed rows, deterministic plotted points and both statistics per filter", async () => {
    useI18n.setState({ language: "en" });
    render(<ExoplanetPcaLab open onClose={() => {}} />);
    const dialog = screen.getByRole("dialog");
    await waitFor(() => expect(dialog.querySelectorAll("math")).toHaveLength(2));
    expect(dialog).toHaveAccessibleName("Exoplanet PCA");
    const filter = screen.getByRole("combobox", { name: "Exoplanet discovery method" });
    expect(dialog).toHaveTextContent("two standardized variables");
    expect(dialog).toHaveTextContent("(1 + |r|) / 2");
    expect(dialog).toHaveTextContent("not independent evidence");
    for (const [method, rows, plotted, share, correlation] of [
      ["all", "6,402", 801, "95.9", "0.917"],
      ["Transit", "4,776", 796, "95.5", "0.909"],
      ["Radial Velocity", "1,169", 585, "94.5", "0.890"],
    ] as const) {
      fireEvent.change(filter, { target: { value: method } });
      const readout = dialog.querySelector("[aria-live=polite]")!;
      expect(readout).toHaveTextContent(rows);
      expect(readout).toHaveTextContent(share);
      expect(readout).toHaveTextContent(correlation);
      expect(dialog.querySelector("figcaption")).toHaveTextContent(rows);
      expect(dialog.querySelector("figcaption")).toHaveTextContent(String(plotted));
      expect(dialog.querySelectorAll(".pca-plot circle")).toHaveLength(plotted);
      const ticks = Array.from(dialog.querySelectorAll(".pca-plot g[aria-hidden]"));
      const scales = dialog.querySelectorAll(".pca-scales dd");
      expect(scales).toHaveLength(2);
      for (const axis of [0, 1]) {
        expect(Array.from(scales[axis].children, tick => tick.textContent))
          .toEqual(ticks.map(group => group.querySelectorAll("text")[axis].textContent));
      }
    }
  });
});
