// HR diagram: data hvězd, generátor hlavní posloupnosti.
export interface StarDatum {
  name: string;
  tempK: number;      // efektivní teplota
  lum: number;        // svítivost v L_sun
  cls: "main" | "giant" | "dwarf";
}

export const STAR_PRESETS: StarDatum[] = [
  { name: "Slunce", tempK: 5778, lum: 1, cls: "main" },
  { name: "Sirius A", tempK: 9940, lum: 25.4, cls: "main" },
  { name: "Vega", tempK: 9602, lum: 40, cls: "main" },
  { name: "Proxima Centauri", tempK: 3042, lum: 0.0017, cls: "main" },
  { name: "Betelgeuse", tempK: 3600, lum: 126000, cls: "giant" },
  { name: "Aldebaran", tempK: 3910, lum: 439, cls: "giant" },
  { name: "Arcturus", tempK: 4286, lum: 170, cls: "giant" },
  { name: "Antares", tempK: 3660, lum: 75900, cls: "giant" },
  { name: "Sirius B", tempK: 25200, lum: 0.056, cls: "dwarf" },
  { name: "Procyon B", tempK: 7740, lum: 0.00055, cls: "dwarf" },
  { name: "van Maanen 2", tempK: 6220, lum: 0.00016, cls: "dwarf" },
  { name: "40 Eri B", tempK: 16500, lum: 0.013, cls: "dwarf" },
];

/** Seeded generátor hlavní posloupnosti (T 2500–30000 K, L ~ T^4 škálování + šum). */
export function mainSequence(n = 120, seed = 7): StarDatum[] {
  let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const out: StarDatum[] = [];
  for (let i = 0; i < n; i++) {
    const t = 2500 + rnd() * 27500;
    const lumMS = Math.pow(t / 5778, 4) * (0.7 + rnd() * 0.6);
    out.push({ name: `MS-${i + 1}`, tempK: Math.round(t), lum: lumMS, cls: "main" });
  }
  return out;
}

export function giants(n = 25, seed = 21): StarDatum[] {
  let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const out: StarDatum[] = [];
  for (let i = 0; i < n; i++) {
    const t = 3000 + rnd() * 2500;
    const lum = 100 * Math.pow(10, rnd() * 3);
    out.push({ name: `Obr-${i + 1}`, tempK: Math.round(t), lum, cls: "giant" });
  }
  return out;
}

export function dwarfs(n = 25, seed = 99): StarDatum[] {
  let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const out: StarDatum[] = [];
  for (let i = 0; i < n; i++) {
    const t = 5000 + rnd() * 25000;
    const lum = 0.0001 * Math.pow(10, rnd() * 2.5);
    out.push({ name: `BT-${i + 1}`, tempK: Math.round(t), lum, cls: "dwarf" });
  }
  return out;
}

export const CLS_LABEL: Record<StarDatum["cls"], string> = {
  main: "Hlavní posloupnost",
  giant: "Červení obři",
  dwarf: "Bílí trpaslíci",
};

export const CLS_COLOR: Record<StarDatum["cls"], string> = {
  main: "var(--nm-accent)",
  giant: "var(--nm-red)",
  dwarf: "var(--nm-muted)",
};
