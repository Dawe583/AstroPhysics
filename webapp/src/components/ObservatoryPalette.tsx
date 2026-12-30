import { useDashboard } from "@/store";
import { useState } from "react";
import { NeuToggle } from "./ui/NeuToggle";
import { Check } from "lucide-react";

import { options, saveAppearance, type Setting } from "@/lib/appearance";

function AppearanceOptions({ setting, en }: { setting: Setting; en: boolean }) {
  const [active, setActive] = useState(
    document.documentElement.dataset[setting] ?? options[setting][0][0],
  );
  const [temporary, setTemporary] = useState(false);
  function choose(id: string) {
    const dashboard = useDashboard.getState();
    if ((id === "oled" || id === "night") && !dashboard.dark) dashboard.toggleTheme();
    setActive(id);
    setTemporary(!saveAppearance(setting, id));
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
  const [touch, setTouch] = useState(() => {
    try {
      return localStorage.getItem("astro-dock-touch") === "on";
    } catch {
      return false;
    }
  });
  const [error, setError] = useState(false);
  return (
    <>
      <AppearanceOptions setting="finish" en={en} />
      <AppearanceOptions setting="palette" en={en} />
      {typeof navigator.vibrate === "function" && (
        <div className="setting-row">
          <div>
            {en ? "Vibrate on dock selection" : "Vibrace spodní lišty"}
            {error && (
              <small role="alert">
                {en ? "Storage unavailable" : "Úložiště není dostupné"}
              </small>
            )}
          </div>
          <NeuToggle
            label={en ? "Vibrate on dock selection" : "Vibrace spodní lišty"}
            checked={touch}
            onChange={(value) => {
              try {
                localStorage.setItem("astro-dock-touch", value ? "on" : "off");
                setTouch(value);
                setError(false);
                if (value) navigator.vibrate(8);
              } catch {
                setError(true);
              }
            }}
          />
        </div>
      )}
    </>
  );
}
