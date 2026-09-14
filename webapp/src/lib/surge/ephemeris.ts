// Hrubý sluneční model a obecné poznámky; bez efemerid Měsíce a planet.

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
  if (!Number.isFinite(date.getTime()) || !Number.isFinite(latDeg) || Math.abs(latDeg) > 90 || !Number.isFinite(lonDeg) || Math.abs(lonDeg) > 180) return { rise: "—", set: "—", note: "Zkontroluj datum a souřadnice." };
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
  return { rise: fmtTime(rise), set: fmtTime(set), note: `Deklinace Slunce ${(dec * 180 / Math.PI).toFixed(1)}°. Hrubý model bez rovnice času (odchylka samotné rovnice času až asi 16 minut), terénu a aktuální refrakce.` };
}

/** Lunar rise/set needs orbital coordinates; phase alone cannot determine it. */
export function moonRiseSet(_date: Date, _latDeg: number, _lonDeg: number): RiseSet {
  return { rise: "—", set: "—", note: "Časy Měsíce nejsou vypočteny. Fáze nestačí k určení východu a západu." };
}

export interface PlanetVisibility {
  planet: string;
  status: string;
  tip: string;
}

/** General observing notes, not date-specific planetary ephemerides. */
export function planetVisibility(_date: Date): PlanetVisibility[] {
  return [
    { planet: "Merkur", status: "Viditelnost nevypočtena", tip: "Pozoruj jen při bezpečné úhlové vzdálenosti od Slunce." },
    { planet: "Venuše", status: "Viditelnost nevypočtena", tip: "Velmi jasná planeta; aktuální polohu ověř v efemeridě." },
    { planet: "Mars", status: "Viditelnost nevypočtena", tip: "Opozice nastává přibližně každých 26 měsíců." },
    { planet: "Jupiter", status: "Viditelnost nevypočtena", tip: "Galileovské měsíce ukáže i malý dalekohled." },
    { planet: "Saturn", status: "Viditelnost nevypočtena", tip: "Vzhled prstenců závisí na jejich sklonu vůči Zemi." },
  ];
}
