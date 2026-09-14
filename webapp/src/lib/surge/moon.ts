// Night Planner: faze Mesice + astronomicka noc (zjednoduseny model).
// Ciste funkce, zadne zavislosti. Vsechny uhly ve stupnich, casy v Date (UTC).

export type MoonPhaseName =
  | "Nov"
  | "Dorustajici srpek"
  | "Prvni ctvrt"
  | "Dorustajici Mesic"
  | "Uplnek"
  | "Couvajici Mesic"
  | "Posledni ctvrt"
  | "Couvajici srpek";

export interface MoonInfo {
  /** Vek Mesice ve dnech od nove (0..29.53) */
  ageDays: number;
  /** Osvetleny podil 0..1 */
  illumination: number;
  /** Nazev faze (CZ) */
  phaseName: MoonPhaseName;
  /** Emoji pro rychlou orientaci */
  emoji: string;
}

const SYNODIC = 29.530588853;
// Referencni nov: 2000-01-06 18:14 UTC
const REF_NEW = Date.UTC(2000, 0, 6, 18, 14) / 86400000;

export function moonInfo(date: Date): MoonInfo {
  const d = date.getTime() / 86400000;
  let age = (d - REF_NEW) % SYNODIC;
  if (age < 0) age += SYNODIC;
  const phase = (age / SYNODIC) * Math.PI * 2;
  const illumination = (1 - Math.cos(phase)) / 2;
  const idx = Math.floor(((age / SYNODIC) * 8 + 0.5) % 8);
  const names: MoonPhaseName[] = [
    "Nov",
    "Dorustajici srpek",
    "Prvni ctvrt",
    "Dorustajici Mesic",
    "Uplnek",
    "Couvajici Mesic",
    "Posledni ctvrt",
    "Couvajici srpek",
  ];
  const emojis = ["\u{1F311}", "\u{1F312}", "\u{1F313}", "\u{1F314}", "\u{1F315}", "\u{1F316}", "\u{1F317}", "\u{1F318}"];
  return { ageDays: age, illumination, phaseName: names[idx], emoji: emojis[idx] };
}

export interface TwilightTimes {
  /** Vecerni astronomicky soumrak (Slunce -18 deg sestupne), null = nenastava (bila noc) */
  astroDusk: Date | null;
  /** Ranni astronomicky soumrak (Slunce -18 deg vzestupne) */
  astroDawn: Date | null;
  /** Delka astronomicke noci v hodinach (0 = zadna) */
  astroNightHours: number;
  /** Je bila noc (Slunce neklesne pod -18)? */
  whiteNight: boolean;
}

function sunDeclination(dayOfYear: number): number {
  // Jednoducha aproximace deklinace Slunce (Cooper)
  return -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
}

function hourAngleDeg(latDeg: number, decDeg: number, altDeg: number): number | null {
  const lat = (latDeg * Math.PI) / 180;
  const dec = (decDeg * Math.PI) / 180;
  const alt = (altDeg * Math.PI) / 180;
  const cosH = (Math.sin(alt) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
  if (cosH < -1 || cosH > 1) return null;
  return (Math.acos(cosH) * 180) / Math.PI;
}

function startOfDayUTC(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Vypocet astronomicke noci pro danou zemepisnou sirku. Zjednoduseny model (bez rovnice casu). */
export function astroNight(date: Date, latDeg: number): TwilightTimes {
  const midnight = startOfDayUTC(date);
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const doy = Math.floor((midnight.getTime() - start) / 86400000);
  const dec = sunDeclination(doy);
  const h = hourAngleDeg(latDeg, dec, -18);
  if (h === null) {
    // Slunce neklesne pod -18 deg -> bila noc (leto ve vysokych sirkach)
    // nebo polarni noc/pol. den se zde zjednodusuje na 0/24 podle deklinace
    const polarDay = latDeg > 0 ? dec > 0 : dec < 0;
    return {
      astroDusk: null,
      astroDawn: null,
      astroNightHours: 0,
      whiteNight: polarDay,
    };
  }
  // Slunecni pulnoc ~ 00:00 UTC korigovana jen zemepisnou delkou? Drzime se zjednoduseni: 12h +/- H.
  // H ve stupnich -> hodiny: H/15. Vecerni soumrak = 12 + H/15 ... posuneme na nocni okno:
  // astronomicky soumrak vecer = 24 - (12 - H/15)... jednoduse: dusk = 12:00 + H/15, dawn = 36:00 - H/15 (druhy den rano)
  const duskH = 12 + h / 15;
  const dawnH = 36 - h / 15;
  const dusk = new Date(midnight.getTime() + duskH * 3600000);
  const dawn = new Date(midnight.getTime() + dawnH * 3600000);
  const hours = Math.max(0, (dawn.getTime() - dusk.getTime()) / 3600000);
  return { astroDusk: dusk, astroDawn: dawn, astroNightHours: hours, whiteNight: false };
}

export interface TargetTip {
  name: string;
  kind: string;
  reason: string;
}

/** Doporuceni objektu dle rocniho obdobi + faze Mesice. Ciste heuristika pro amaterske pozorovani. */
export function recommendTargets(date: Date, illumination: number): TargetTip[] {
  const m = date.getUTCMonth();
  const dark = illumination < 0.35;
  const seasonal: TargetTip[] =
    m >= 10 || m <= 1
      ? [
          { name: "M42 Velka mlhovina v Orionu", kind: "emisni mlhovina", reason: "Zimni klasika vysoko na jihu." },
          { name: "M45 Plejady", kind: "otevrena hvezdokupa", reason: "Krasne i triedrem, idealni v zime." },
          { name: "M31 Galaxie v Andromede", kind: "galaxie", reason: "Na podzim/zimu vysoko vecer." },
        ]
      : m >= 2 && m <= 4
        ? [
            { name: "M51 Virnik", kind: "galaxie", reason: "Jarni galaxie v souhvezdi Honicich psu." },
            { name: "M13 v Herkulovi", kind: "kulova hvezdokupa", reason: "Na jare stoupa na vychode." },
            { name: "M104 Sombrero", kind: "galaxie", reason: "Jarni okno galaxii v Panne." },
          ]
        : m >= 5 && m <= 7
          ? [
              { name: "M13 v Herkulovi", kind: "kulova hvezdokupa", reason: "Letni zenitovy klenot." },
              { name: "M8 Laguna", kind: "emisni mlhovina", reason: "Letni Mlecna draha ve Strelci." },
              { name: "Albireo (beta Cyg)", kind: "dvojhvezda", reason: "Barevna dvojhvezda na letni vecery." },
            ]
          : [
              { name: "NGC 7000 Severni Amerika", kind: "emisni mlhovina", reason: "Podzimni Labut vysoko." },
              { name: "M33 Trojuhelnik", kind: "galaxie", reason: "Tmava podzimni obloha preje galaxiim." },
              { name: "Chi+h Persei", kind: "dvojita hvezdokupa", reason: "Podzimni klasika pro maly dalekohled." },
            ];
  if (dark) return [{ name: "Slabe deep-sky dle seznamu vyse", kind: "tip", reason: "Mesic nerusi — vyuzij tmavou oblohu." }, ...seasonal];
  return [
    { name: "Mesic — kratery u terminatoru", kind: "Mesic", reason: "Pri velkem Mesici pozoruj stiny u rozhrani svetla." },
    { name: "Dvojhvezdy (Albireo, Epsilon Lyrae)", kind: "dvojhvezdy", reason: "Jasne cile odolne vuci mesicnimu svitu." },
    ...seasonal.slice(0, 1),
  ];
}
