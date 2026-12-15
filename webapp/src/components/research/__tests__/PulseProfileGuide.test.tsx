import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PulseProfileGuide from "../PulseProfileGuide";

describe("NICER pulse profile guide", () => {
  for (const language of ["cs", "en"] as const) {
    it(`repeats the illustrative cycle without counting it twice (${language})`, () => {
      const cs = language === "cs";
      render(<PulseProfileGuide language={language} />);
      const toggle = screen.getByRole("button", { name: cs ? "Opakovat cyklus" : "Repeat cycle" });
      const status = screen.getByRole("status");
      const plot = screen.getByRole("img");
      const counts = () => Array.from(plot.querySelectorAll(".pulse-bin"), bin => bin.childElementCount);
      const cycle = [1, 3, 7, 5, 3, 2, 1, 2];
      expect(screen.getByText(cs ? /smyšlená data/i : /synthetic data/i)).toBeInTheDocument();
      expect(plot).toHaveAccessibleName(/1, 3, 7, 5, 3, 2, 1, 2/);
      expect(counts()).toEqual(cycle);
      expect(status).toHaveTextContent("24");
      expect(screen.getByRole("figure")).toHaveTextContent(cs ? /32 dílů/ : /32 bins per spin/);
      expect(screen.getByRole("complementary")).toHaveTextContent(cs ? /ne počet fotonů/ : /not photons/);
      expect(toggle).toHaveAttribute("aria-pressed", "false");
      fireEvent.click(toggle);
      expect(counts()).toEqual([...cycle, ...cycle]);
      expect(toggle).toHaveAttribute("aria-pressed", "true");
      expect(plot).toHaveAccessibleName(/1, 3, 7, 5, 3, 2, 1, 2$/);
      expect(status).toHaveTextContent(cs ? /stejných 24/i : /same 24/i);
      fireEvent.click(toggle);
      expect(counts()).toEqual(cycle);
      expect(screen.getByRole("link", { name: /Choudhury/ })).toHaveAttribute(
        "href", "https://doi.org/10.3847/2041-8213/ad5a6f",
      );
      expect(screen.getByRole("link", { name: /J0437/ })).toHaveAttribute(
        "href", "https://heasarc.gsfc.nasa.gov/docs/nicer/science_nuggets/20240822.html",
      );
    });
  }
});
