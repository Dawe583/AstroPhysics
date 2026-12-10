import { beforeEach, describe, expect, it } from "vitest";
import { useI18n } from "@/lib/i18n/store";

describe("i18n store t()", () => {
  beforeEach(() => {
    useI18n.setState({ language: "en" });
  });

  it("substitutes params literally, including $ patterns", () => {
    const t = useI18n.getState().t;
    expect(t("Data uložena na server (verze {version}).", { version: "$&" })).toBe(
      "Data saved to server (version $&).",
    );
    expect(t("Data uložena na server (verze {version}).", { version: "$$" })).toBe(
      "Data saved to server (version $$).",
    );
    expect(t("Data uložena na server (verze {version}).", { version: "$`" })).toBe(
      "Data saved to server (version $`).",
    );
    expect(t("Data uložena na server (verze {version}).", { version: "$'" })).toBe(
      "Data saved to server (version $').",
    );
  });

  it("escapes regex metacharacters in param names", () => {
    useI18n.setState({ language: "cs" });
    const t = useI18n.getState().t;
    // Unknown key falls back to the key itself; the decoy {aXb} must not
    // match the {a.b} pattern, where "." would otherwise match any char.
    expect(t("Hodnota {aXb} a {a.b}.", { "a.b": "OK" })).toBe("Hodnota {aXb} a OK.");
    expect(t("Hodnota {a[b}.", { "a[b": "OK" })).toBe("Hodnota OK.");
  });

  it("falls back to the key itself for unknown keys (CS identity)", () => {
    useI18n.setState({ language: "cs" });
    const t = useI18n.getState().t;
    expect(t("Neexistující klíč.")).toBe("Neexistující klíč.");
  });
});
