/**
 * Kosmicky zebricek vzdalenosti — ciste funkce, port 1:1 ze Swift `LadderMath`.
 *
 * Konvence: hvezdne vzdalenosti v parsecich, kosmologicke v megaparsecich.
 * Neplatny vstup vraci NaN (nikdy nevyhazuje). H0 v km/s/Mpc.
 */
export interface CurvePoint {
  z: number;
  mpc: number;
}

// Fyzikalni konstanty (stejne hodnoty jako Swift `Phys`).
export const C_MS = 299792458;
export const PC_M = 3.085677581491367e16; // IAU 2015 presny parsec
export const YEAR_S = 3.15576e7;

// Jednotky a fiducialni parametry
export const ARCSEC_PER_RADIAN = 648000 / Math.PI;
export const MAS_PER_ARCSEC = 1000;
export const KM_PER_MPC = (PC_M * 1e6) / 1000;
export const PARSEC_PER_MPC = 1e6;

/** Planck 2018 base-LCDM TT,TE,EE+lowE+lensing (A&A 641, A6, 2020, Tab. 2). */
export const PLANCK_H0 = 67.36;
export const PLANCK_OMEGA_M = 0.3153;
export const PLANCK_OMEGA_LAMBDA = 1 - 0.3153;
export const PLANCK_H0_SIGMA = 0.54;
/** SH0ES mistni hodnota, Riess et al., ApJL 934, L7 (2022). */
export const SHOES_H0 = 73.04;
export const SHOES_H0_SIGMA = 1.04;

const INTEGRATION_STEPS = 2048;
const CURVE_STEPS_PER_SEGMENT = 40;

// ---------- Pricka 1 · geometrie ----------

/** d[pc] = 1 / p["] — definice parsecu. NaN pro nekladnou paralaxu. */
export function parallaxDistanceParsec(arcsec: number): number {
  if (!Number.isFinite(arcsec) || arcsec <= 0) return NaN;
  return 1 / arcsec;
}

/** Inverze: paralaxa v obloukovych vterinach pro vzdalenost v pc. */
export function parallaxArcsec(distanceParsec: number): number {
  if (!Number.isFinite(distanceParsec) || distanceParsec <= 0) return NaN;
  return 1 / distanceParsec;
}

/** Uhel sevreny pricnou delkou, v obloukovych vterinach (limit malych uhlu th = s/d). */
export function angleArcsec(size: number, distance: number): number {
  if (!Number.isFinite(size) || !Number.isFinite(distance) || distance <= 0) return NaN;
  return (size / distance) * ARCSEC_PER_RADIAN;
}

// ---------- Magnitudovy system ----------

/** Modul vzdalenosti mu = 5 log10(d/pc) - 5. */
export function distanceModulus(distanceParsec: number): number {
  if (!Number.isFinite(distanceParsec) || distanceParsec <= 0) return NaN;
  return 5 * Math.log10(distanceParsec) - 5;
}

/** Inverze: d = 10^(mu/5 + 1) parsecu. */
export function distanceFromModulus(modulus: number): number {
  if (!Number.isFinite(modulus)) return NaN;
  const d = Math.pow(10, modulus / 5 + 1);
  return Number.isFinite(d) ? d : NaN;
}

/** Zdanliva magnituda m = M + mu (bez extinkce). */
export function apparentMagnitude(absolute: number, distanceParsec: number): number {
  const mu = distanceModulus(distanceParsec);
  if (!Number.isFinite(absolute) || !Number.isFinite(mu)) return NaN;
  return absolute + mu;
}

/**
 * Zlomkova chyba vzdalenosti z rozptylu v magnitudach: 10^(sigma/5) - 1.
 * 0.15 mag ≈ 7 %, 0.4 mag ≈ 20 %.
 */
export function distanceUncertaintyFraction(magnitudeScatter: number): number {
  if (!Number.isFinite(magnitudeScatter) || magnitudeScatter < 0) return NaN;
  return Math.pow(10, magnitudeScatter / 5) - 1;
}

// ---------- Pricka 2 · cefeidy ----------

export const CEPHEID_SLOPE: number = -2.81;
export const CEPHEID_ZERO_POINT = -1.43;

/** Leavittuv zakon M_V = -2.81 log10(P/den) - 1.43 (Feast & Catchpole 1997). */
export function cepheidAbsoluteMagnitude(periodDays: number): number {
  if (!Number.isFinite(periodDays) || periodDays <= 0) return NaN;
  return CEPHEID_SLOPE * Math.log10(periodDays) + CEPHEID_ZERO_POINT;
}

/** Perioda z absolutni magnitudy — Leavittuv zakon pozpatku (kontrola). */
export function cepheidPeriodDays(absoluteMagnitude: number): number {
  if (!Number.isFinite(absoluteMagnitude) || CEPHEID_SLOPE === 0) return NaN;
  const p = Math.pow(10, (absoluteMagnitude - CEPHEID_ZERO_POINT) / CEPHEID_SLOPE);
  return Number.isFinite(p) ? p : NaN;
}

// ---------- Pricka 3 · supernovy Ia ----------

/** Fiducialni maximum M_B = -19.3 po Phillipsove korekci (Riess SH0ES: -19.253). */
export function typeIaPeakAbsoluteMagnitude(): number {
  return -19.3;
}
/** Zbytkovy rozptyl ≈ 0.15 mag ⇒ 7% vzdalenost. */
export const TYPE_IA_SCATTER_MAGNITUDES = 0.15;

// ---------- Pricka 4 · Tully-Fisher ----------

export const SOLAR_ABSOLUTE_MAGNITUDE_V = 4.81; // Willmer 2018
export const MILKY_WAY_LUMINOSITY_V = 2.0e10; // Flynn et al. 2006, v L_sun
export const MILKY_WAY_ROTATION_KMS = 220; // IAU doporuceni

/** Absolutni magnituda Mlece dráhy, spocitana z M_sun a L (nikoli citovana). */
export function milkyWayAbsoluteMagnitudeV(): number {
  return SOLAR_ABSOLUTE_MAGNITUDE_V - 2.5 * Math.log10(MILKY_WAY_LUMINOSITY_V);
}

/** Tully-Fisher: M = M_MW - 2.5 α log10(v/220). Default α = 4. */
export function tullyFisherAbsoluteMagnitude(rotationVelocityKmS: number, slope = 4): number {
  if (!Number.isFinite(rotationVelocityKmS) || rotationVelocityKmS <= 0) return NaN;
  if (!Number.isFinite(slope) || MILKY_WAY_ROTATION_KMS <= 0) return NaN;
  const ratio = rotationVelocityKmS / MILKY_WAY_ROTATION_KMS;
  if (ratio <= 0) return NaN;
  return milkyWayAbsoluteMagnitudeV() - 2.5 * slope * Math.log10(ratio);
}
/** Nominalni rozptyl opticke TF ≈ 0.4 mag ⇒ 20 %. */
export const TULLY_FISHER_SCATTER_MAGNITUDES = 0.4;

// ---------- Pricka 5 · Hubbleuv tok ----------

/** Hubbleova vzdalenost c/H0 v Mpc (≈ 4451 Mpc pro Planck H0). */
export function hubbleDistanceHorizonMpc(h0: number = PLANCK_H0): number {
  if (!Number.isFinite(h0) || h0 <= 0) return NaN;
  return C_MS / 1000 / h0;
}

/** Hubbleuv cas 1/H0 v Gyr (≈ 14.5 Gyr pro Planck H0). */
export function hubbleTimeGyr(h0: number = PLANCK_H0): number {
  if (!Number.isFinite(h0) || h0 <= 0) return NaN;
  return KM_PER_MPC / h0 / YEAR_S / 1e9;
}

/** Recesni rychlost v = H0·d. Lokalni tok; pod ~70 Mpc dominuji pekuliarni rychlosti. */
export function hubbleRecessionVelocity(distanceMpc: number, h0: number = PLANCK_H0): number {
  if (!Number.isFinite(distanceMpc) || !Number.isFinite(h0)) return NaN;
  return h0 * distanceMpc;
}

/** Vzdalenost z recesni rychlosti d = v/H0 v Mpc. */
export function hubbleDistanceMpc(velocityKmS: number, h0: number = PLANCK_H0): number {
  if (!Number.isFinite(velocityKmS) || !Number.isFinite(h0) || h0 <= 0) return NaN;
  return velocityKmS / h0;
}

// ---------- Kosmologicke vzdalenosti ----------

/** Bezrozmerna expanzni rychlost E(z) pro LCDM (Hogg). Radiace vynechana. */
export function expansionRate(z: number, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): number {
  if (!Number.isFinite(z) || z <= -1 || !Number.isFinite(omegaM) || !Number.isFinite(omegaLambda)) return NaN;
  const omegaK = 1 - omegaM - omegaLambda;
  const a1 = 1 + z;
  const inside = omegaM * a1 * a1 * a1 + omegaK * a1 * a1 + omegaLambda;
  if (!Number.isFinite(inside) || inside <= 0) return NaN;
  return Math.sqrt(inside);
}

/** Komovni vzdalenost D_C = (c/H0) ∫ dz/E(z) v Mpc (Simpson, Hogg eq. 15). */
export function comovingDistanceMpc(z: number, h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): number {
  if (!Number.isFinite(z) || !Number.isFinite(h0) || h0 <= 0) return NaN;
  if (z <= 0) return z === 0 ? 0 : NaN;
  let invalid = false;
  const integral = simpson(0, z, INTEGRATION_STEPS, (zz) => {
    const e = expansionRate(zz, omegaM, omegaLambda);
    if (!Number.isFinite(e) || e <= 0) {
      invalid = true;
      return 0;
    }
    return 1 / e;
  });
  if (invalid || !Number.isFinite(integral)) return NaN;
  const d = hubbleDistanceHorizonMpc(h0) * integral;
  return Number.isFinite(d) ? d : NaN;
}

/** Pricna komovni vzdalenost D_M (Hogg eq. 16) v Mpc. */
export function transverseComovingDistanceMpc(z: number, h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): number {
  return transverseFromComovingMpc(comovingDistanceMpc(z, h0, omegaM, omegaLambda), h0, omegaM, omegaLambda);
}

/** Krivostni cast D_M — pro plochy model vraci argument beze zmeny. */
export function transverseFromComovingMpc(comovingMpc: number, h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): number {
  if (!Number.isFinite(comovingMpc)) return NaN;
  const dh = hubbleDistanceHorizonMpc(h0);
  if (!Number.isFinite(dh) || dh <= 0) return NaN;
  const omegaK = 1 - omegaM - omegaLambda;
  if (!Number.isFinite(omegaK)) return NaN;
  if (Math.abs(omegaK) < 1e-9) return comovingMpc;
  const root = Math.sqrt(Math.abs(omegaK));
  if (!(root > 0)) return comovingMpc;
  const x = (root * comovingMpc) / dh;
  if (!Number.isFinite(x)) return NaN;
  const value = omegaK > 0 ? (dh / root) * Math.sinh(x) : (dh / root) * Math.sin(x);
  if (!Number.isFinite(value) || value < 0) return NaN;
  return value;
}

/** Komovni vzdalenost na rovnomerne mrizce — jeden kumulativni pruchod, pro grafy. */
export function comovingDistanceCurveMpc(toRedshift: number, samples = 72, h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): CurvePoint[] {
  if (!Number.isFinite(toRedshift) || toRedshift <= 0 || samples < 2 || !Number.isFinite(h0) || h0 <= 0) return [];
  const dh = hubbleDistanceHorizonMpc(h0);
  if (!Number.isFinite(dh) || dh <= 0) return [];
  const dz = toRedshift / samples;
  if (!Number.isFinite(dz) || dz <= 0) return [];
  const out: CurvePoint[] = [{ z: 0, mpc: 0 }];
  let accumulated = 0;
  for (let index = 1; index <= samples; index++) {
    let invalid = false;
    const from = (index - 1) * dz;
    const to = index * dz;
    const segment = simpson(from, to, CURVE_STEPS_PER_SEGMENT, (zz) => {
      const e = expansionRate(zz, omegaM, omegaLambda);
      if (!Number.isFinite(e) || e <= 0) {
        invalid = true;
        return 0;
      }
      return 1 / e;
    });
    if (invalid || !Number.isFinite(segment)) return out;
    accumulated += segment;
    const value = dh * accumulated;
    if (!Number.isFinite(value)) return out;
    out.push({ z: to, mpc: value });
  }
  return out;
}

/** Luminiscencni vzdalenost D_L = (1+z)·D_M v Mpc. */
export function luminosityDistanceMpc(z: number, h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): number {
  const dm = transverseComovingDistanceMpc(z, h0, omegaM, omegaLambda);
  if (!Number.isFinite(dm) || !Number.isFinite(z) || z <= -1) return NaN;
  return (1 + z) * dm;
}

/** Uhlovo-prumerova vzdalenost D_A = D_M/(1+z) v Mpc (nemonotonni!). */
export function angularDiameterDistanceMpc(z: number, h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): number {
  const dm = transverseComovingDistanceMpc(z, h0, omegaM, omegaLambda);
  if (!Number.isFinite(dm) || !Number.isFinite(z) || z <= -1) return NaN;
  const denom = 1 + z;
  if (denom <= 0) return NaN;
  return dm / denom;
}

/** Rudý posuv maxima D_A — bisekce (pro Planck ≈ 1.59; pro EdS presne 1.25). */
export function redshiftOfMaximumAngularDiameterDistance(h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA, searchTo = 12): number {
  if (!Number.isFinite(searchTo) || searchTo <= 0) return NaN;
  const dh = hubbleDistanceHorizonMpc(h0);
  if (!Number.isFinite(dh) || dh <= 0) return NaN;
  const omegaK = 1 - omegaM - omegaLambda;
  if (!Number.isFinite(omegaK)) return NaN;
  const g = (z: number): number => {
    const e = expansionRate(z, omegaM, omegaLambda);
    const dc = comovingDistanceMpc(z, h0, omegaM, omegaLambda);
    if (!Number.isFinite(e) || e <= 0 || !Number.isFinite(dc)) return NaN;
    const dm = transverseFromComovingMpc(dc, h0, omegaM, omegaLambda);
    if (!Number.isFinite(dm)) return NaN;
    let slope: number;
    if (Math.abs(omegaK) < 1e-9) {
      slope = 1;
    } else {
      const x = (Math.sqrt(Math.abs(omegaK)) * dc) / dh;
      if (!Number.isFinite(x)) return NaN;
      slope = omegaK > 0 ? Math.cosh(x) : Math.cos(x);
    }
    if (!Number.isFinite(slope)) return NaN;
    return ((1 + z) * dh * slope) / e - dm;
  };
  let low = 0;
  let high = searchTo;
  const gLow = g(low);
  const gHigh = g(high);
  if (!Number.isFinite(gLow) || !Number.isFinite(gHigh) || !(gLow > 0) || !(gHigh < 0)) return NaN;
  for (let i = 0; i < 28; i++) {
    const mid = 0.5 * (low + high);
    const v = g(mid);
    if (!Number.isFinite(v)) return NaN;
    if (v > 0) low = mid;
    else high = mid;
  }
  const z = 0.5 * (low + high);
  return Number.isFinite(z) ? z : NaN;
}

/** Lookback cas v Gyr, t_L = (1/H0) ∫ dz/((1+z)E(z)) (Hogg eq. 30). */
export function lookbackTimeGyr(z: number, h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): number {
  if (!Number.isFinite(z) || !Number.isFinite(h0) || h0 <= 0) return NaN;
  if (z <= 0) return z === 0 ? 0 : NaN;
  let invalid = false;
  const integral = simpson(0, z, INTEGRATION_STEPS, (zz) => {
    const e = expansionRate(zz, omegaM, omegaLambda);
    if (!Number.isFinite(e) || e <= 0) {
      invalid = true;
      return 0;
    }
    return 1 / ((1 + zz) * e);
  });
  if (invalid || !Number.isFinite(integral)) return NaN;
  const t = hubbleTimeGyr(h0) * integral;
  return Number.isFinite(t) ? t : NaN;
}

/** Uhlova velikost v obloukovych vterinach pro vlastni delku v kpc pri z. */
export function angularSizeArcsec(properSizeKpc: number, z: number, h0: number = PLANCK_H0, omegaM: number = PLANCK_OMEGA_M, omegaLambda: number = PLANCK_OMEGA_LAMBDA): number {
  if (!Number.isFinite(properSizeKpc) || properSizeKpc <= 0) return NaN;
  const da = angularDiameterDistanceMpc(z, h0, omegaM, omegaLambda);
  if (!Number.isFinite(da) || da <= 0) return NaN;
  return angleArcsec(properSizeKpc / 1000, da);
}

// ---------- Namerene orientacni body ----------

/** Nejistota paralaxy Gaia DR3 pro jasne zdroje ≈ 0.02 mas (G ≤ 15). */
export const GAIA_BRIGHT_PARALLAX_SIGMA_MAS = 0.02;
/** Vzdalenost, kde je to 10 %: spocitano, ne citovano. */
export function gaiaTenPercentHorizonParsec(): number {
  return parallaxDistanceParsec((10 * GAIA_BRIGHT_PARALLAX_SIGMA_MAS) / MAS_PER_ARCSEC);
}
/** Paralaxa Proximy Centauri 768.07 mas (Gaia DR3). */
export const PROXIMA_PARALLAX_MAS = 768.07;
/** LMC 49 590 pc z pozdejsich zakrytovych dvojhvezd (Pietrzynski et al., Nature 567, 200, 2019). */
export const LMC_ECLIPSING_BINARY_DISTANCE_PARSEC = 49590;
/** Kupa v Panne 16.5 Mpc z kolisani plosneho jasu (Mei et al., ApJ 655, 144, 2007). */
export const VIRGO_DISTANCE_MPC = 16.5;

// ---------- Kvadratura ----------

function simpson(a: number, b: number, steps: number, integrand: (x: number) => number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 0;
  const n = Math.max(2, steps % 2 === 0 ? steps : steps + 1);
  const h = (b - a) / n;
  if (!Number.isFinite(h) || h <= 0) return 0;
  let sum = integrand(a) + integrand(b);
  for (let i = 1; i < n; i++) {
    sum += (i % 2 === 1 ? 4 : 2) * integrand(a + i * h);
  }
  const result = (sum * h) / 3;
  return Number.isFinite(result) ? result : NaN;
}

// ---------- Self-checks (port LadderMathChecks) ----------

export interface LadderCheck {
  label: string;
  passed: boolean;
}

function close(value: number, reference: number, tolerance: number): boolean {
  if (!Number.isFinite(value) || !Number.isFinite(reference)) return false;
  const scale = Math.max(Math.abs(reference), Number.MIN_VALUE);
  return Math.abs(value - reference) / scale <= tolerance;
}

/** Kotva: D_C(z=1, Planck) dle Wrightovy kalkulacky ≈ 3395 Mpc (tolerance 3 %). */
const COMOVING_AT_UNIT_REDSHIFT_REFERENCE_MPC = 3395;

export function runLadderChecks(): LadderCheck[] {
  const results: LadderCheck[] = [];
  const onePc = parallaxDistanceParsec(1);
  const oneArcsec = parallaxArcsec(1);
  results.push({ label: "p = 1″ ⇒ d = 1\u00A0pc, a zpět, přesně", passed: onePc === 1 && oneArcsec === 1 });

  const modulusAtTen = distanceModulus(10);
  const tenFromZero = distanceFromModulus(0);
  results.push({
    label: "μ(10\u00A0pc) = 0 a 10^(μ/5+1) = 10\u00A0pc",
    passed: Number.isFinite(modulusAtTen) && Math.abs(modulusAtTen) <= 1e-12 && close(tenFromZero, 10, 1e-12),
  });

  const absolute = typeIaPeakAbsoluteMagnitude();
  const apparentAtKpc = apparentMagnitude(absolute, 1000);
  const modulusAtKpc = distanceModulus(1000);
  results.push({
    label: "m − M = μ při 1\u00A0kpc (μ = 10 přesně)",
    passed: close(apparentAtKpc - absolute, modulusAtKpc, 1e-12) && Math.abs(modulusAtKpc - 10) <= 1e-12,
  });

  let roundTripOK = true;
  for (let e = -3; e <= 10.001; e += 0.5) {
    const d = Math.pow(10, e);
    if (!close(distanceFromModulus(distanceModulus(d)), d, 1e-9)) roundTripOK = false;
  }
  results.push({ label: "d → μ → d round-trip 10⁻³ až 10¹⁰ pc", passed: roundTripOK });

  results.push({
    label: "D_C(z=1, Planck) souhlasí s publikovanou kalkulačkou na 3\u00A0%",
    passed: close(comovingDistanceMpc(1), COMOVING_AT_UNIT_REDSHIFT_REFERENCE_MPC, 0.03),
  });

  const z = 2.3;
  const dl = luminosityDistanceMpc(z);
  const da = angularDiameterDistanceMpc(z);
  results.push({
    label: "D_L/D_A = (1+z)² při z = 2,3 (Etherington)",
    passed: Number.isFinite(dl) && Number.isFinite(da) && da > 0 && close(dl / da, (1 + z) * (1 + z), 1e-9),
  });

  const peak = redshiftOfMaximumAngularDiameterDistance();
  const gridStep = 0.25;
  let gridPeak = NaN;
  let gridBest = -Infinity;
  for (let step = 1; step <= 16; step++) {
    const gz = step * gridStep;
    const dda = angularDiameterDistanceMpc(gz);
    if (Number.isFinite(dda) && dda > gridBest) {
      gridBest = dda;
      gridPeak = gz;
    }
  }
  results.push({
    label: "D_A vrcholí při z ≈ 1,6 a klesá na obě strany",
    passed:
      Number.isFinite(peak) &&
      Number.isFinite(gridPeak) &&
      Math.abs(peak - gridPeak) <= gridStep &&
      angularDiameterDistanceMpc(peak) > angularDiameterDistanceMpc(peak + 0.5) &&
      angularDiameterDistanceMpc(peak) > angularDiameterDistanceMpc(peak - 0.5),
  });

  const tiny = 1e-4;
  results.push({
    label: "D_L → cz/H₀ pro z → 0 lépe než 0,1\u00A0%",
    passed: close(luminosityDistanceMpc(tiny), hubbleDistanceMpc((C_MS / 1000) * tiny), 1e-3),
  });

  const velocity = hubbleRecessionVelocity(100);
  results.push({
    label: "v = H₀d se invertuje na d = v/H₀ při 100\u00A0Mpc",
    passed: close(hubbleDistanceMpc(velocity), 100, 1e-12),
  });

  let edsOK = true;
  for (const zz of [0.1, 0.5, 1.0, 3.0]) {
    const numeric = comovingDistanceMpc(zz, PLANCK_H0, 1, 0);
    const closedForm = 2 * hubbleDistanceHorizonMpc() * (1 - 1 / Math.sqrt(1 + zz));
    if (!close(numeric, closedForm, 1e-9)) edsOK = false;
  }
  results.push({ label: "D_C souhlasí s EdS uzavřeným tvarem na 10⁻⁹", passed: edsOK });

  results.push({
    label: "EdS D_A se otáčí přesně při z = 5/4",
    passed: close(redshiftOfMaximumAngularDiameterDistance(PLANCK_H0, 1, 0), 1.25, 1e-6),
  });

  return results;
}
