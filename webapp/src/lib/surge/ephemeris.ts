// Efemeridy mini: vychod/zapad Slunce a Mesice + viditelnost planet (zjednodusene).

export interface RiseSet {
  rise: string;
  set: string;
  note: string;
}

function fmtTime(date: Date): string {
  const h = date.getUTCHours().toString().padStart(2, "0");
  const m = date.getUTCMinutes().toString().padStart(2, "0");
  return `${h}:${m} UTC`;
}

function sunDecl(doy: number): number {
  return (-23.44 * Math.PI) / 180 * Math.cos(((2 * Math.PI) / 365) * (doy + 10));
}

/** Zjednoduseny vychod/zapad Slunce pro zem. sirku/delku. Vraci casy UTC. */
export function sunRiseSet(date: Date, latDeg: number, lonDeg: number): RiseSet {
  const midnight = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const doy = Math.floor((midnight.getTime() - start) / 86400000);
  const dec = sunDecl(doy);
  const lat = (latDeg * Math.PI) / 180;
  // horni okraj Slunce -0.833 deg
  const alt = (-0.833 * Math.PI) / 180;
  const cosH = (Math.sin(alt) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
  if (cosH < -1) return { rise: "—", set: "—", note: "Polarni den — Slunce nezapada." };
  if (cosH > 1) return { rise: "—", set: "—", note: "Polarni noc — Slunce nevychazi." };
  const hDeg = (Math.acos(cosH) * 180) / Math.PI;
  const hHours = hDeg / 15;
  // Slunecni poledne UTC ~ 12 - lon/15 (bez rovnice casu)
  const noon = 12 - lonDeg / 15;
  const rise = new Date(midnight.getTime() + (noon - hHours) * 3600000);
  const set = new Date(midnight.getTime() + (noon + hHours) * 3600000);
  return { rise: fmtTime(rise), set: fmtTime(set), note: `Deklinace Slunce ${(dec * 180 / Math.PI).toFixed(1)}°. Zjednoduseny model.` };
}

/** Velmi hruby odhad vychodu/zapadu Mesice: posun ~50 min denne dle veku Mesice. */
export function moonRiseSet(date: Date, latDeg: number, lonDeg: number): RiseSet {
  const sun = sunRiseSet(date, latDeg, lonDeg);
  if (sun.rise === "—") return { rise: "—", set: "—", note: "Nelze urcit (polarni den/noc)." };
  // vek Mesice dle referencniho nova
  const SYNODIC = 29.530588853;
  const ref = Date.UTC(2000, 0, 6, 18, 14) / 86400000;
  const d = date.getTime() / 86400000;
  let age = (d - ref) % SYNODIC;
  if (age < 0) age += SYNODIC;
  const shiftMin = age * 50; // Mesic vychazi denne o ~50 min pozdeji
  const parse = (s: string): number => {
    const [h, m] = s.split(" ")[0].split(":").map(Number);
    return h * 60 + m;
  };
  const addMin = (mins: number, extra: number): string => {
    const t = (((mins + extra) % 1440) + 1440) % 1440;
    return `${Math.floor(t / 60).toString().padStart(2, "0")}:${Math.floor(t % 60).toString().padStart(2, "0")} UTC`;
  };
  return {
    rise: addMin(parse(sun.rise), shiftMin),
    set: addMin(parse(sun.set), shiftMin + 720 > 1440 ? shiftMin - 720 : shiftMin),
    note: `Odhad z veku Mesice ${age.toFixed(1)} dne. Presnost ±1 h.`,
  };
}

export interface PlanetVisibility {
  planet: string;
  status: string;
  tip: string;
}

/** Ilustrativni viditelnost planet: cyklicky model dle dne v roce (neni presna efemerida). */
export function planetVisibility(date: Date): PlanetVisibility[] {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const doy = Math.floor((date.getTime() - start) / 86400000);
  const label = (f: number): string =>
    f < 0.25 ? "Ranni obloha" : f < 0.5 ? "Celooblohovy vecer" : f < 0.75 ? "Vecerni obloha" : "Slabe pozorovatelna";

  const cycDefs: { planet: string; period: number; offset: number; tip: string }[] = [
    { planet: "Merkur", period: 116, offset: 10, tip: "Hledej tesne po zapadu Slunce u obzoru." },
    { planet: "Venuse", period: 584, offset: 100, tip: "Nejjasnejsi objekt po Slunci a Mesici." },
    { planet: "Mars", period: 780, offset: 200, tip: "Cerveny kotoucek; opozice cca kazdych 26 mesicu." },
    { planet: "Jupiter", period: 399, offset: 50, tip: "Galileovske mesice i malym dalekohledem." },
    { planet: "Saturn", period: 378, offset: 300, tip: "Prstenec viditelny od ~30× zvetseni." },
  ];
  return cycDefs.map((p) => {
    const f = ((doy + p.offset) % p.period) / p.period;
    return { planet: p.planet, status: label(f), tip: p.tip };
  });
}
