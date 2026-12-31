const palettes = [
  ["deep", "Deep Space", "earth"],
  ["horizon", "Event Horizon", "hole"],
  ["aurora", "Aurora", "uranus"],
  ["oled", "OLED Black", "space"],
  ["night", "Night Vision", "mars"],
] as const;
const finishes = [
  ["glass", "Astra Glass", "Astra Glass"],
  ["matte", "Mat", "Matte"],
  ["classic", "Klasika", "Classic"],
] as const;

export const options = { palette: palettes, finish: finishes };
export type Setting = keyof typeof options;
const storageKey = (setting: Setting) => "astro-observatory-" + setting;

// Apply both before the first render, even in a storage-restricted browser.
export function restoreAppearance() {
  try {
    const saved = localStorage.getItem(strengthKey);
    if (saved) applyStrength(Number(saved));
  } catch {
    // CSS provides the default intensity.
  }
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

export function saveAppearance(setting: Setting, id: string) {
  document.documentElement.dataset[setting] = id;
  try {
    localStorage.setItem(storageKey(setting), id);
    return true;
  } catch {
    return false;
  }
}

const strengthKey = "astro-observatory-glass-strength";

function applyStrength(percent: number) {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) return;
  document.documentElement.style.setProperty("--glass-strength", String(percent / 100));
}

export function saveStrength(percent: number) {
  applyStrength(percent);
  try {
    localStorage.setItem(strengthKey, String(percent));
    return true;
  } catch {
    return false;
  }
}
