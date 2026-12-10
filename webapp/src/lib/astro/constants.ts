export interface AstroConstant {
  symbol: string;
  name: string;
  value: number;
  unit: string;
  description: string;
  category: "fundamentální" | "astronomická" | "částicová" | "kosmologická";
  uncertainty?: number | null;
  exact?: boolean;
}

export const ASTRO_CONSTANTS: AstroConstant[] = [
  { symbol: "c", name: "Rychlost světla", value: 299792458, unit: "m·s⁻¹", description: "Rychlost světla ve vakuu, definitorická.", category: "fundamentální", exact: true },
  { symbol: "G", name: "Gravitační konstanta", value: 6.6743e-11, unit: "m³·kg⁻¹·s⁻²", description: "Newtonova gravitační konstanta (CODATA 2022).", category: "fundamentální", uncertainty: 1.5e-15 },
  { symbol: "h", name: "Planckova konstanta", value: 6.62607015e-34, unit: "J·s", description: "Planckova konstanta, definitorická.", category: "fundamentální", exact: true },
  { symbol: "ħ", name: "Redukovaná Planckova konstanta", value: 1.054571817e-34, unit: "J·s", description: "h / 2π.", category: "fundamentální", exact: true },
  { symbol: "kB", name: "Boltzmannova konstanta", value: 1.380649e-23, unit: "J·K⁻¹", description: "Vazba teploty a energie.", category: "fundamentální", exact: true },
  { symbol: "σ", name: "Stefan–Boltzmannova konstanta", value: 5.670374419e-8, unit: "W·m⁻²·K⁻⁴", description: "Celkový výkon záření černého tělesa.", category: "fundamentální", exact: true },
  { symbol: "b", name: "Wienova konstanta", value: 2.897771955e-3, unit: "m·K", description: " maximum Planckovy křivky: λmax·T = b.", category: "fundamentální", exact: true },
  { symbol: "NA", name: "Avogadrova konstanta", value: 6.02214076e23, unit: "mol⁻¹", description: "Počet částic v molu, definitorická.", category: "fundamentální", exact: true },
  { symbol: "R", name: "Molární plynová konstanta", value: 8.31446261815324, unit: "J·mol⁻¹·K⁻¹", description: "R = NA·kB.", category: "fundamentální", exact: true },
  { symbol: "F", name: "Faradayova konstanta", value: 96485.33212331002, unit: "C·mol⁻¹", description: "Náboj molu elektronů.", category: "fundamentální", exact: true },
  { symbol: "ℓP", name: "Planckova délka", value: 1.616255e-35, unit: "m", description: "Škála kvantové gravitace.", category: "fundamentální", uncertainty: 1.8e-40 },
  { symbol: "tP", name: "Planckův čas", value: 5.391247e-44, unit: "s", description: "Planckova délka / c.", category: "fundamentální", uncertainty: 6e-49 },
  { symbol: "mP", name: "Planckova hmotnost", value: 2.176434e-8, unit: "kg", description: "Hmotnostní škála kvantové gravitace.", category: "fundamentální", uncertainty: 2.4e-13 },
  { symbol: "TP", name: "Planckova teplota", value: 1.416784e32, unit: "K", description: "Teplotní škála kvantové gravitace.", category: "fundamentální", uncertainty: 1.6e27 },
  { symbol: "atm", name: "Standardní atmosféra", value: 101325, unit: "Pa", description: "Definovaný tlak.", category: "fundamentální", exact: true },
  { symbol: "Vm", name: "Molární objem ideálního plynu", value: 2.2710954641486e-2, unit: "m³·mol⁻¹", description: "Při 273,15\u00A0K a 100\u00A0kPa.", category: "fundamentální", exact: true },
  { symbol: "Mu", name: "Molární hmotnostní konstanta", value: 1.00000000105e-3, unit: "kg·mol⁻¹", description: "Téměř 1 g/mol.", category: "fundamentální", uncertainty: 3e-13 },
  { symbol: "mp", name: "Hmotnost protonu", value: 1.67262192595e-27, unit: "kg", description: "Klidová hmotnost protonu.", category: "částicová", uncertainty: 5.2e-37 },
  { symbol: "mn", name: "Hmotnost neutronu", value: 1.67492750056e-27, unit: "kg", description: "Klidová hmotnost neutronu.", category: "částicová", uncertainty: 8.5e-37 },
  { symbol: "me", name: "Hmotnost elektronu", value: 9.1093837015e-31, unit: "kg", description: "Klidová hmotnost elektronu.", category: "částicová", uncertainty: 2.8e-40 },
  { symbol: "u", name: "Atomová hmotnostní jednotka", value: 1.66053906892e-27, unit: "kg", description: "1/12 hmotnosti ¹²C.", category: "částicová", uncertainty: 5.2e-37 },
  { symbol: "mp/me", name: "Poměr hmotností proton/elektron", value: 1836.152673426, unit: "–", description: "Bezrozměrný poměr.", category: "částicová", uncertainty: 3.2e-7 },
  { symbol: "a₀", name: "Bohrův poloměr", value: 5.29177210544e-11, unit: "m", description: "Poloměr vodíku v základu.", category: "částicová", uncertainty: 8.2e-21 },
  { symbol: "α", name: "Konstanta jemné struktury", value: 7.2973525643e-3, unit: "–", description: "Síla elektromagnetismu.", category: "částicová", uncertainty: 1.1e-12 },
  { symbol: "α⁻¹", name: "Převrácená jemná struktura", value: 137.035999177, unit: "–", description: "1/α.", category: "částicová", uncertainty: 2.1e-8 },
  { symbol: "R∞", name: "Rydbergova konstanta", value: 1.097373156816e7, unit: "m⁻¹", description: "Spektrální čáry vodíku.", category: "částicová", uncertainty: 2.1e-5 },
  { symbol: "Eh", name: "Hartreeho energie", value: 4.359744722206e-18, unit: "J", description: "Atomová jednotka energie.", category: "částicová", uncertainty: 4.1e-30 },
  { symbol: "λC", name: "Comptonova vlnová délka elektronu", value: 2.42631023538e-12, unit: "m", description: "h/(me·c).", category: "částicová", uncertainty: 7.3e-22 },
  { symbol: "re", name: "Klasický poloměr elektronu", value: 2.8179403205e-15, unit: "m", description: "α³/(4πR∞).", category: "částicová", uncertainty: 1.3e-24 },
  { symbol: "σT", name: "Thomsonův průřez", value: 6.6524587321e-29, unit: "m²", description: "Rozptyl fotonu na volném elektronu.", category: "částicová", uncertainty: 6.1e-38 },
  { symbol: "eV", name: "Elektronvolt", value: 1.602176634e-19, unit: "J", description: "Energie elektronu urychleného 1 V.", category: "částicová", exact: true },
  { symbol: "μB", name: "Bohrův magneton", value: 9.2740100657e-24, unit: "J·T⁻¹", description: "Magnetický moment elektronu.", category: "částicová", uncertainty: 2.9e-33 },
  { symbol: "μN", name: "Jaderný magneton", value: 5.0507837393e-27, unit: "J·T⁻¹", description: "Magnetický moment nukleonu.", category: "částicová", uncertainty: 1.6e-36 },
  { symbol: "e", name: "Elementární náboj", value: 1.602176634e-19, unit: "C", description: "Náboj protonu, definitorický.", category: "fundamentální", exact: true },
  { symbol: "Φ₀", name: "Kvantum magnetického toku", value: 2.067833848461929e-15, unit: "Wb", description: "h/(2e).", category: "fundamentální", exact: true },
  { symbol: "G₀", name: "Kvantum vodivosti", value: 7.748091729863649e-5, unit: "S", description: "2e²/h.", category: "fundamentální", exact: true },
  { symbol: "RK", name: "von Klitzingova konstanta", value: 25812.8074593045, unit: "Ω", description: "h/e².", category: "fundamentální", exact: true },
  { symbol: "KJ", name: "Josephsonova konstanta", value: 4.835978484169836e14, unit: "Hz·V⁻¹", description: "2e/h.", category: "fundamentální", exact: true },
  { symbol: "Z₀", name: "Impedance vakua", value: 376.730313412, unit: "Ω", description: "μ₀·c.", category: "fundamentální", uncertainty: 5.7e-8 },
  { symbol: "ε₀", name: "Permitivita vakua", value: 8.8541878188e-12, unit: "F·m⁻¹", description: "1/(μ₀c²).", category: "fundamentální", uncertainty: 1.4e-20 },
  { symbol: "μ₀", name: "Permeabilita vakua", value: 1.25663706127e-6, unit: "N·A⁻²", description: "Magnetická konstanta.", category: "fundamentální", uncertainty: 2e-16 },
  { symbol: "AU", name: "Astronomická jednotka", value: 149597870700, unit: "m", description: "Střední vzdálenost Země–Slunce, definitorická.", category: "astronomická", exact: true },
  { symbol: "pc", name: "Parsek", value: 3.08567758149137e16, unit: "m", description: "Vzdálenost s paralaxou 1″.", category: "astronomická", exact: true },
  { symbol: "ly", name: "Světelný rok", value: 9.4607304725808e15, unit: "m", description: "Dráha světla za juliánský rok.", category: "astronomická", exact: true },
  { symbol: "yr", name: "Juliánský rok", value: 31557600, unit: "s", description: "365,25 dne.", category: "astronomická", exact: true },
  { symbol: "M☉", name: "Hmotnost Slunce", value: 1.98847e30, unit: "kg", description: "Standardní sluneční hmotnost (IAU 2015).", category: "astronomická", uncertainty: 4.4e25 },
  { symbol: "R☉", name: "Poloměr Slunce", value: 6.957e8, unit: "m", description: "Nominální sluneční poloměr (IAU 2015).", category: "astronomická", exact: true },
  { symbol: "L☉", name: "Zářivost Slunce", value: 3.828e26, unit: "W", description: "Nominální sluneční zářivost (IAU 2015).", category: "astronomická", exact: true },
  { symbol: "M⊕", name: "Hmotnost Země", value: 5.97217e24, unit: "kg", description: "Hmotnost Země.", category: "astronomická", uncertainty: 1.2e20 },
  { symbol: "R⊕", name: "Poloměr Země", value: 6.371e6, unit: "m", description: "Střední poloměr Země.", category: "astronomická" },
  { symbol: "MJ", name: "Hmotnost Jupiteru", value: 1.89813e27, unit: "kg", description: "Hmotnost Jupiteru.", category: "astronomická" },
  { symbol: "gn", name: "Standardní tíhové zrychlení", value: 9.80665, unit: "m·s⁻²", description: "Definované tíhové zrychlení.", category: "astronomická", exact: true },
  { symbol: "H0", name: "Hubbleova konstanta", value: 70, unit: "km·s⁻¹·Mpc⁻¹", description: "Výchozí hodnota pro výpočty (nastavitelná 60–80).", category: "kosmologická", uncertainty: 0.5 },
  { symbol: "Ωm", name: "Hustota hmoty", value: 0.315, unit: "–", description: "Planck 2018, ploché ΛCDM.", category: "kosmologická" },
  { symbol: "ΩΛ", name: "Hustota temné energie", value: 0.685, unit: "–", description: "Planck 2018, ploché ΛCDM.", category: "kosmologická" },
];

export function searchConstants(query: string): AstroConstant[] {
  const q = query.trim().toLowerCase();
  if (!q) return ASTRO_CONSTANTS;
  return ASTRO_CONSTANTS.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.symbol.toLowerCase().includes(q) ||
      c.unit.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
  );
}

export function formatConstantValue(v: number): string {
  if (v === 0) return "0";
  const exp = Math.floor(Math.log10(Math.abs(v)));
  if (exp >= -3 && exp <= 5) return String(v);
  const mant = v / Math.pow(10, exp);
  return `${mant.toPrecision(6)}×10^${exp}`;
}
