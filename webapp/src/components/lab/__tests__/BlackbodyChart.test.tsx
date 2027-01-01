import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import BlackbodyChart from "../BlackbodyChart";

describe("blackbody graph band fraction", () => {
  it.each([
    ["cs", "99,48 %", "16,14 %", "93,33 %"],
    ["en", "99.48 %", "16.14 %", "93.33 %"],
  ] as const)("shows integrated energy over the displayed band, %s", (language, solar, cool, hot) => {
    useI18n.setState({ language });
    render(<BlackbodyChart />);
    expect(screen.getByText(solar)).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: /Teplota|Temperature/ }), { target: { value: "500" } });
    expect(screen.getByText(cool)).toBeTruthy();
    fireEvent.change(screen.getByRole("slider", { name: /Teplota|Temperature/ }), { target: { value: "40000" } });
    expect(screen.getByText(hot)).toBeTruthy();
  });
});
