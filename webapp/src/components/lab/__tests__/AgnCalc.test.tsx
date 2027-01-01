import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import { AgnCalc } from "../WorkbenchCalcs";

describe("AGN constant-efficiency growth estimate", () => {
  it.each(["cs","en"] as const)("shows corrected growth, no accretion, and attained target (%s)", language => {
    useI18n.setState({ language });
    render(<AgnCalc />);
    expect(screen.getByText(/t_Sal = 500\.545/)).toBeTruthy();
    expect(screen.getByText(/2\.30509\s*Gyr/)).toBeTruthy();
    const caption = screen.getByText(language === "en" ? /Continuous accretion at constant/ : /Model spojité akrece/);
    expect(caption.getAttribute("lang")).toBe(language);
    expect(screen.getByText(language === "en" ? /growth to 1e10/ : /růst na 1e10/)).toBeTruthy();
    fireEvent.change(screen.getByRole("spinbutton", { name: /Eddington/ }), { target: { value: "0" } });
    expect(screen.getByText(/t_Sal = ∞\s*Myr/)).toBeTruthy();
    expect(screen.getByText(/1e10\s*M☉: ∞\s*Gyr/)).toBeTruthy();
    fireEvent.change(screen.getByRole("spinbutton", { name: /log₁₀\(M\/M☉\)/ }), { target: { value: "10" } });
    expect(screen.getByText(/1e10\s*M☉: 0\.00000\s*Gyr/)).toBeTruthy();
    fireEvent.change(screen.getByRole("spinbutton", { name: /Eddington/ }), { target: { value: "-1" } });
    expect(screen.getByText(/Require λ ≥ 0/)).toBeTruthy();
    expect((screen.getByRole("button", { name: /Uložit do poznámky|Save to note/ }) as HTMLButtonElement).disabled).toBe(true);
  });
});
