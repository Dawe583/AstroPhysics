import { getMsun } from "./orbital";
import { schwarzschildRadius } from "./blackholes";

/** Frequency shift between a static spherical surface and an observer at infinity.
 * Input units: solar masses and kilometres; no stellar interior or EOS is assumed.
 * The log1p/expm1 form avoids subtracting two nearly equal values for weak fields.
 */
export function stellarSurface(massSolar: number, radiusKm: number) {
  const schwarzschildKm = schwarzschildRadius(massSolar * getMsun()) / 1000;
  if (!Number.isFinite(radiusKm) || !(schwarzschildKm > 0 && radiusKm > schwarzschildKm)) {
    throw new RangeError("A static surface requires a positive mass and R > 2GM/c².");
  }
  const ratio = schwarzschildKm / radiusKm;
  return { schwarzschildKm, compactness: ratio / 2, redshift: Math.expm1(-0.5 * Math.log1p(-ratio)) };
}
