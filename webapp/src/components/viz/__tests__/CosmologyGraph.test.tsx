import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";
import CosmologyGraph from "../CosmologyGraph";

describe("de Sitter doubling example", () => {
  const language = useI18n.getState().language;
  afterEach(() => {
    cleanup();
    useI18n.setState({ language });
  });

  for (const lang of ["cs", "en"] as const) {
    it(`brackets the exact time on the fixed curve without loading its preset (${lang})`, async () => {
      const en = lang === "en";
      const local = (s: string) => en ? s : s.replace(".", ",");
      useI18n.setState({ language: lang });
      const { container } = render(<CosmologyGraph />);
      await waitFor(() => expect(container.querySelector(".katex-mathml")).toBeInTheDocument());
      const example = screen.getByRole("region", { name: en ? /scale factor double/i : /škálový faktor zdvojnásobí/i });
      expect(example).toHaveTextContent("Ωm = 0");
      expect(example).toHaveTextContent("ΩΛ = 1");
      expect(example).toHaveTextContent("H = H₀");
      expect(example).toHaveTextContent("1/H₀");
      expect(example).toHaveTextContent(local("0.05"));
      expect(example).toHaveTextContent(local("0.10"));
      expect(example).toHaveTextContent("ln 2 ≈ " + local("0.6931"));
      expect(within(example).getByRole("link", { name: /Yoshida.*Quintin.*5\.1/ })).toHaveAttribute(
        "href", "https://arxiv.org/pdf/1803.07085v2#page=5",
      );

      const matter = screen.getByRole("slider", { name: /Ωm/ });
      const vacuum = screen.getByRole("slider", { name: /ΩΛ/ });
      const cursor = screen.getByRole("slider", { name: en ? "Integration time" : "Čas integrace" });
      fireEvent.change(matter, { target: { value: "0.5" } });
      expect(screen.getByTestId("density-warning")).toBeVisible();
      fireEvent.click(screen.getByText(en ? /Sample table/ : /Tabulka vzorků/));
      const table = await screen.findByRole("table");
      const buttons = within(example).getAllByRole("button");
      expect(buttons).toHaveLength(2);
      // a = 0.05 exp(H₀t), rounded as in the plot; ln 2 lies strictly between samples 34 and 35.
      for (const [i, index, time, scale] of [[0, "34", "0.68", "0.0987"], [1, "35", "0.70", "0.1007"]] as const) {
        expect(buttons[i]).toHaveTextContent("H₀t = " + local(time));
        expect(buttons[i]).toHaveTextContent("a = " + local(scale));
        fireEvent.click(buttons[i]);
        expect(buttons[i]).toHaveAttribute("aria-pressed", "true");
        expect(buttons[1 - i]).toHaveAttribute("aria-pressed", "false");
        expect(cursor).toHaveValue(index);
        expect(cursor.getAttribute("aria-valuetext")).toContain("De Sitter: " + local(scale));
        const row = table.querySelector("tr[aria-current=true]")!;
        expect(row.querySelector("th")).toHaveTextContent(local(time));
        expect(row.lastElementChild).toHaveTextContent(local(scale));
        expect(row.querySelector("td")).toHaveTextContent(screen.getByTestId("custom-scale").textContent!);
        expect(matter).toHaveValue("0.5");
        expect(vacuum).toHaveValue("0.7");
        expect(screen.getByTestId("density-warning")).toBeVisible();
      }
      fireEvent.click(screen.getByRole("button", { name: en ? "Reset model" : "Obnovit model" }));
      expect(cursor).toHaveValue("120");
      expect(screen.getByTestId("coincident-model")).toHaveTextContent("ΛCDM");
      expect(within(example).queryByRole("button", { pressed: true })).toBeNull();
    });
  }
});
