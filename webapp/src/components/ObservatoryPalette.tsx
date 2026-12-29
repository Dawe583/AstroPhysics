import { useState } from "react";
import { Check } from "lucide-react";

const palettes = [
  ["deep", "Deep Space", "earth"],
  ["horizon", "Event Horizon", "hole"],
  ["aurora", "Aurora", "uranus"],
] as const;
type Palette = (typeof palettes)[number][0];
const key = "astro-observatory-palette";

export function restorePalette() {
  try {
    const saved = localStorage.getItem(key);
    document.documentElement.dataset.palette =
      palettes.find(([id]) => id === saved)?.[0] ?? "deep";
  } catch {
    document.documentElement.dataset.palette = "deep";
  }
}

export function ObservatoryPalette({ en }: { en: boolean }) {
  const [active, setActive] = useState(
    document.documentElement.dataset.palette ?? "deep",
  );
  const [temporary, setTemporary] = useState(false);
  function choose(id: Palette) {
    document.documentElement.dataset.palette = id;
    setActive(id);
    try {
      localStorage.setItem(key, id);
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  return (
    <fieldset className="observatory-palette">
      <legend>{en ? "Observatory colours" : "Barvy observatoře"}</legend>
      <div>
        {palettes.map(([id, name, image]) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === active}
            onClick={() => choose(id)}
          >
            <img src={"/planets/" + image + ".webp"} alt="" />
            {id === active && <Check size={18} aria-hidden="true" />}
            <span>{name}</span>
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
