import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadEnDictionary, useI18n } from "@/lib/i18n/store";

const eagerDictionary = useI18n.getState().dictionary;

describe("i18n store t()", () => {
  beforeEach(() => {
    useI18n.setState({ language: "en", dictionary: eagerDictionary });
  });

  afterEach(() => {
    useI18n.setState({ language: "cs", dictionary: eagerDictionary });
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

describe("lazy EN dictionary", () => {
  beforeEach(() => {
    useI18n.setState({ language: "en" });
  });

  afterEach(() => {
    useI18n.setState({ language: "cs", dictionary: eagerDictionary });
  });

  it("falls back to the key while the lazy dictionary is not loaded", () => {
    useI18n.setState({ dictionary: null });
    const t = useI18n.getState().t;
    expect(t("Přehled")).toBe("Přehled");
    expect(t("Klíč {n}", { n: "1" })).toBe("Klíč 1");
  });

  it("loads the EN dictionary on demand, including wave-6 keys", async () => {
    useI18n.setState({ dictionary: null });
    await loadEnDictionary();
    const t = useI18n.getState().t;
    expect(t("Přehled")).toBe("Overview");
    expect(t("Žádné úkoly")).toBe("No tasks");
  });

  it("loads EN when setLanguage switches to English", async () => {
    useI18n.setState({ dictionary: null });
    useI18n.getState().setLanguage("en");
    await loadEnDictionary();
    expect(useI18n.getState().t("Přehled")).toBe("Overview");
  });
});
