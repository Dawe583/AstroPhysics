import { useState } from "react";
import { Check } from "lucide-react";

const palettes = [
  ["deep", "Deep Space", "earth"],
  ["horizon", "Event Horizon", "hole"],
  ["aurora", "Aurora", "uranus"],
] as const;
const finishes = [
  ["glass", "Sklo", "Glass"],
  ["matte", "Mat", "Matte"],
  ["classic", "Klasika", "Classic"],
] as const;

const options = { palette: palettes, finish: finishes };
type Setting = keyof typeof options;
const storageKey = (setting: Setting) => "astro-observatory-" + setting;

// Apply both before the first render, even in a storage-restricted browser.
export function restorePalette() {
  for (const setting of ["palette", "finish"] as const) {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(storageKey(setting));
    } catch {
      // The control remains usable for the current session.
    }
    const choices = options[setting];
    document.documentElement.dataset[setting] =
      choices.find(([id]) => id === saved)?.[0] ?? choices[0][0];
  }
}

function AppearanceOptions({ setting, en }: { setting: Setting; en: boolean }) {
  const [active, setActive] = useState(
    document.documentElement.dataset[setting] ?? options[setting][0][0],
  );
  const [temporary, setTemporary] = useState(false);
  function choose(id: string) {
    document.documentElement.dataset[setting] = id;
    setActive(id);
    try {
      localStorage.setItem(storageKey(setting), id);
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  const isPalette = setting === "palette";
  return (
    <fieldset className={"observatory-" + setting}>
      <legend>
        {isPalette
          ? en
            ? "Observatory colours"
            : "Barvy observatoře"
          : en
            ? "Surface finish"
            : "Povrch rozhraní"}
      </legend>
      <div>
        {options[setting].map(([id, name, detail]) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === active}
            onClick={() => choose(id)}
          >
            {isPalette ? (
              <img src={"/planets/" + detail + ".webp"} alt="" />
            ) : (
              <i aria-hidden="true" data-sample={id} />
            )}
            {id === active && <Check size={18} aria-hidden="true" />}
            <span>{isPalette || !en ? name : detail}</span>
          </button>
        ))}
      </div>
      {temporary && (
        <small role="status">
          {en
            ? "Storage unavailable. Applies until reload."
            : "Úložiště není dostupné. Volba platí do obnovení stránky."}
        </small>
      )}
    </fieldset>
  );
}

export function ObservatoryPalette({ en }: { en: boolean }) {
  return (
    <>
      <AppearanceOptions setting="finish" en={en} />
      <AppearanceOptions setting="palette" en={en} />
    </>
  );
}
