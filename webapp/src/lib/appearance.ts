const palettes = [
  ["deep", "Deep Space", "earth"],
  ["horizon", "Event Horizon", "hole"],
  ["aurora", "Aurora", "uranus"],
  ["oled", "OLED Black", "space"],
  ["night", "Night Vision", "mars"],
] as const;
const finishes = [
  ["glass", "Sklo", "Glass"],
  ["matte", "Mat", "Matte"],
  ["classic", "Klasika", "Classic"],
] as const;

export const options = { palette: palettes, finish: finishes };
export type Setting = keyof typeof options;
const storageKey = (setting: Setting) => "astro-observatory-" + setting;

// Apply both before the first render, even in a storage-restricted browser.
export function restoreAppearance() {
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
